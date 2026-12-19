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

        public async Task<RoomUpdateResult> UpdateAsync(int id, RoomInputDto dto)
        {
            var room = await _repository.GetByIdAsync(id);
            if (room == null)
            {
                return RoomUpdateResult.NotFound;
            }

            if (await _repository.NameExistsForOtherRoomAsync(dto.Name, id))
            {
                return RoomUpdateResult.DuplicateName;
            }

            room.Name = dto.Name;
            room.Capacity = dto.Capacity;
            room.Floor = dto.Floor;
            room.Location = dto.Location;

            await _repository.UpdateAsync(room);

            if (dto.Equipment != null)
            {
                await _repository.ReplaceEquipmentAsync(room.Id, dto.GetEquipmentNames());
            }

            return RoomUpdateResult.Succes;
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
        public async Task<List<BookingDto>?> GetBookingsAsync(int roomId, DateTime? date)
        {
            if (!await _repository.ExistsAsync(roomId))
            {
                return null;
            }

            var bookings = await _repository.GetBookingsAsync(roomId, date);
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

        public async Task<BookingResult> UpdateBookingAsync(int roomId, int bookingId, BookingInputDto dto, string userName, bool isAdmin)
        {
            var booking = await _repository.GetBookingByIdAsync(bookingId);
            if (booking == null || booking.RoomId != roomId)
            {
                return new BookingResult { Error = BookingError.BookingNotFound };
            }

            if (booking.BookedBy != userName && !isAdmin)
            {
                return new BookingResult { Error = BookingError.Forbidden };
            }

            var start = dto.StartTime!.Value;
            var end = dto.EndTime!.Value;

            if (end <= start)
            {
                return new BookingResult { Error = BookingError.InvalidTimes };
            }

            if (await _repository.HasOverlapForOtherBookingsAsync(roomId, start, end, bookingId))
            {
                return new BookingResult { Error = BookingError.Overlap };
            }

            booking.Title = dto.Title;
            booking.StartTime = start;
            booking.EndTime = end;

            await _repository.UpdateBookingAsync(booking);
            return new BookingResult { Booking = booking.ToDto() };
        }

        public async Task<BookingResult> DeleteBookingAsync(int roomId, int bookingId, string userName, bool isAdmin)
        {
            var booking = await _repository.GetBookingByIdAsync(bookingId);
            if (booking == null || booking.RoomId != roomId)
            {
                return new BookingResult { Error = BookingError.BookingNotFound };
            }

            if (booking.BookedBy != userName && !isAdmin)
            {
                return new BookingResult { Error = BookingError.Forbidden };
            }

            await _repository.DeleteBookingAsync(booking);
            return new BookingResult();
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

        public async Task<List<RoomDto>> GetAvailableRoomsAsync(DateTime start, DateTime end, int? minCapacity, string? equipment)
        {
            var rooms = await _repository.GetAvailableRoomsAsync(start, end, minCapacity, equipment);
            return rooms.Select(r => r.ToDto()).ToList();
        }
    }
}
