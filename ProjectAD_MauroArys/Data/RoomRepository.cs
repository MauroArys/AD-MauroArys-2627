using Microsoft.EntityFrameworkCore;
using ProjectAD_MauroArys.Dtos;
using ProjectAD_MauroArys.Model;

namespace ProjectAD_MauroArys.Data
{
    public class RoomRepository : IRoomRepository
    {
        private readonly AppDbContext _context;

        public RoomRepository(AppDbContext context)
        {
            _context = context;
        }
        public async Task<List<Room>> GetAllAsync(RoomQueryDto query)
        {
            return await _context.Rooms
                                    .ApplyQuery(query)
                                    .ToListAsync();
        }
        public async Task<Room?> GetByIdAsync(int id)
        {
            return await _context.Rooms
                .Include(r => r.Bookings)
                .FirstOrDefaultAsync(r => r.Id == id);
        }


        public async Task AddAsync(Room room)
        {
            _context.Rooms.Add(room);
            await _context.SaveChangesAsync();
        }
        public async Task UpdateAsync(Room room)
        {
            _context.Rooms.Update(room);
            await _context.SaveChangesAsync();
        }
        public async Task DeleteAsync(Room room)
        {
            _context.Rooms.Remove(room);
            await _context.SaveChangesAsync();
        }
        public async Task<bool> ExistsAsync(int id)
        {
            return await _context.Rooms.AnyAsync(r => r.Id == id);
        }

        public async Task<List<Booking>> GetBookingsAsync(int roomId, DateTime? date)
        {
            var query = _context.Bookings.Where(b => b.RoomId == roomId);

            if (date != null)
            {
                var dayStart = date.Value.Date;
                var dayEnd = dayStart.AddDays(1);
                query = query.Where(b => b.StartTime < dayEnd && b.EndTime > dayStart);
            }

            return await query.OrderBy(b => b.StartTime).ToListAsync();
        }

        public async Task AddBookingAsync(Booking booking)
        {
            _context.Bookings.Add(booking);
            await _context.SaveChangesAsync();
        }

        public async Task<Booking?> GetBookingByIdAsync(int id)
        {
            return await _context.Bookings.FirstOrDefaultAsync(b => b.Id == id);
        }

        public async Task DeleteBookingAsync(Booking booking)
        {
            _context.Bookings.Remove(booking);
            await _context.SaveChangesAsync();
        }

        public async Task<List<Equipment>> GetEquipmentAsync(int roomId)
        {
            return await _context.Equipment
                                 .Where(e => e.RoomId == roomId)
                                 .ToListAsync();
        }

        public async Task<bool> NameExistsAsync(string name)
        {
            return await _context.Rooms.AnyAsync(r => r.Name == name);
        }

        public async Task<bool> NameExistsForOtherRoomAsync(string name, int roomId)
        {
            return await _context.Rooms.AnyAsync(r => r.Name == name && r.Id != roomId);
        }

        public async Task<bool> HasOverlapAsync(int roomId, DateTime start, DateTime end)
        {
            return await _context.Bookings.AnyAsync(b =>
                b.RoomId == roomId && start < b.EndTime && b.StartTime < end);
        }

        public async Task<bool> HasOverlapForOtherBookingsAsync(int roomId, DateTime start, DateTime end, int bookingId)
        {
            return await _context.Bookings.AnyAsync(b =>
                b.RoomId == roomId
                && b.Id != bookingId
                && start < b.EndTime
                && b.StartTime < end);
        }

        public async Task UpdateBookingAsync(Booking booking)
        {
            _context.Bookings.Update(booking);
            await _context.SaveChangesAsync();
        }

        public async Task<List<Room>> GetAvailableRoomsAsync(DateTime start, DateTime end, int? minCapacity, string? equipment)
        {
            var rooms = _context.Rooms.AsQueryable();

            if (minCapacity != null)
            {
                rooms = rooms.Where(r => r.Capacity >= minCapacity);
            }

            if (!string.IsNullOrWhiteSpace(equipment))
            {
                rooms = rooms.Where(r => r.Equipment.Any(e =>
                    EF.Functions.Like(e.Name, $"%{equipment}%")));
            }

            // Een zaal is vrij als GEEN enkele boeking overlapt met de gevraagde periode
            return await rooms
                .Where(r => !r.Bookings.Any(b => start < b.EndTime && b.StartTime < end))
                .OrderBy(r => r.Name)
                .ToListAsync();
        }
        public async Task ReplaceEquipmentAsync(int roomId, List<string> names)
        {
            // Eerst de oude uitrusting van de zaal verwijderen...
            var oldEquipment = await _context.Equipment
                .Where(e => e.RoomId == roomId)
                .ToListAsync();
            _context.Equipment.RemoveRange(oldEquipment);

            // ...en dan de nieuwe lijst toevoegen
            foreach (var name in names)
            {
                _context.Equipment.Add(new Equipment { RoomId = roomId, Name = name });
            }

            await _context.SaveChangesAsync();
        }
    }
}
