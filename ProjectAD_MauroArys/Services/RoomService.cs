using ProjectAD_MauroArys.Data;
using ProjectAD_MauroArys.Dtos;

namespace ProjectAD_MauroArys.Services
{
    public class RoomService : IRoomService
    {
        private readonly IRoomRepository _repository;

        public RoomService(IRoomRepository repository)
        {
            _repository = repository;
        }

        // ---------------- ROOMS ----------------

        public async Task<List<RoomDto>> GetAllAsync(RoomQueryDto query)
        {
            var rooms = await _repository.GetAllAsync(query);
            return rooms.Select(r => r.ToDto()).ToList();
        }

        public async Task<RoomDetailDto?> GetByIdAsync(int id)
        {
            var room = await _repository.GetByIdAsync(id);
            return room?.ToDetailDto();
        }

        public async Task<RoomDto?> CreateAsync(RoomInputDto dto)
        {
            if (await _repository.NameExistsAsync(dto.Name))
            {
                return null;
            }

            var room = dto.ToEntity();
            await _repository.AddAsync(room);
            return room.ToDto();
        }

        public async Task<bool> UpdateAsync(int id, RoomInputDto dto)
        {
            var room = await _repository.GetByIdAsync(id);
            if (room is null)
            {
                return false;
            }
                

            room.Name = dto.Name;
            room.Capacity = dto.Capacity;
            room.Floor = dto.Floor;
            room.Location = dto.Location;

            await _repository.UpdateAsync(room);
            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var room = await _repository.GetByIdAsync(id);
            if (room is null)
            {
                return false;
            }
                

            await _repository.DeleteAsync(room);
            return true;
        }

        // ---------------- BOOKINGS ----------------
        public async Task<List<BookingDto>?> GetBookingsAsync(int roomId)
        {
            if (!await _repository.ExistsAsync(roomId))
            {
                return null;
            }

            var bookings = await _repository.GetBookingsAsync(roomId);
            return bookings.Select(b => b.ToDto()).ToList();
        }
        public async Task<BookingDto?> GetBookingAsync(int roomId, int bookingId)
        {
            var booking = await _repository.GetBookingByIdAsync(bookingId);
            if (booking is null || booking.RoomId != roomId)
            {
                return null;
            }

            return booking.ToDto();
        }

        public async Task<BookingResult> AddBookingAsync(int roomId, BookingInputDto dto, string bookedBy)
        {
            if (!await _repository.ExistsAsync(roomId))
            {
                return new BookingResult { Error = BookingError.RoomNotFound };
            }

            var start = dto.StartTime!.Value;
            var end = dto.EndTime!.Value;

            if (end <= start)
            {
                return new BookingResult { Error = BookingError.InvalidTimes };
            }

            if (await _repository.HasOverlapAsync(roomId, start, end))
            {
                return new BookingResult { Error = BookingError.Overlap };
            }

            var booking = dto.ToEntity();
            booking.RoomId = roomId;
            booking.BookedBy = bookedBy;

            await _repository.AddBookingAsync(booking);
            return new BookingResult { Booking = booking.ToDto() };
        }

        public async Task<bool> DeleteBookingAsync(int roomId, int bookingId)
        {
            var booking = await _repository.GetBookingByIdAsync(bookingId);
            if (booking is null || booking.RoomId != roomId)
            {
                return false;
            }

            await _repository.DeleteBookingAsync(booking);
            return true;
        }
        public async Task<List<EquipmentDto>?> GetEquipmentAsync(int roomId)
        {
            if (!await _repository.ExistsAsync(roomId))
            {
                return null;
            }

            var equipment = await _repository.GetEquipmentAsync(roomId);
            return equipment.Select(e => e.ToDto()).ToList();
        }

    }
}
