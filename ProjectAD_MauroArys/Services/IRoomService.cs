using ProjectAD_MauroArys.Dtos;

namespace ProjectAD_MauroArys.Services
{
    public interface IRoomService
    {
        Task<List<RoomDto>> GetAllAsync(RoomQueryDto query);
        Task<RoomDetailDto?> GetByIdAsync(int id);
        Task<RoomDto?> CreateAsync(RoomInputDto dto);
        Task<RoomUpdateResult> UpdateAsync(int id, RoomInputDto dto);
        Task<bool> DeleteAsync(int id);

        Task<List<BookingDto>?> GetBookingsAsync(int roomId, DateTime? date);
        Task<BookingDto?> GetBookingAsync(int roomId, int bookingId);
        Task<BookingResult> AddBookingAsync(int roomId, BookingInputDto dto, string bookedBy);
        Task<BookingResult> UpdateBookingAsync(int roomId, int bookingId, BookingInputDto dto, string userName, bool isAdmin);
        Task<BookingResult> DeleteBookingAsync(int roomId, int bookingId, string userName, bool isAdmin);

        Task<List<EquipmentDto>?> GetEquipmentAsync(int roomId);

        Task<List<RoomDto>> GetAvailableRoomsAsync(DateTime start, DateTime end, int? minCapacity, string? equipment);
    }
}