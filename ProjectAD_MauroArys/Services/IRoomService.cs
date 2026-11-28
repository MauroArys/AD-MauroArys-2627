using ProjectAD_MauroArys.Dtos;
using ProjectAD_MauroArys.Model;

namespace ProjectAD_MauroArys.Services
{
    public interface IRoomService
    {
        Task<List<RoomDto>> GetAllAsync(RoomQueryDto query);
        Task<RoomDetailDto?> GetByIdAsync(int id);
        Task<RoomDto?> CreateAsync(RoomInputDto dto);
        Task<bool> UpdateAsync(int id, RoomInputDto dto);
        Task<bool> DeleteAsync(int id);

        Task<List<BookingDto>?> GetBookingsAsync(int roomId);
        Task<BookingDto?> GetBookingAsync(int roomId, int bookingId);
        Task<BookingResult> AddBookingAsync(int roomId, BookingInputDto dto, string bookedBy);
        Task<bool> DeleteBookingAsync(int roomId, int bookingId);

        Task<List<EquipmentDto>?> GetEquipmentAsync(int roomId);

    }
}
