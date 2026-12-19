using ProjectAD_MauroArys.Dtos;
using ProjectAD_MauroArys.Model;

namespace ProjectAD_MauroArys.Data
{
    public interface IRoomRepository
    {
        Task<List<Room>> GetAllAsync(RoomQueryDto query);
        Task<Room?> GetByIdAsync(int id);
        Task AddAsync(Room room);
        Task UpdateAsync(Room room);
        Task DeleteAsync(Room room);
        Task<bool> ExistsAsync(int id);
        

        Task<List<Booking>> GetBookingsAsync(int roomId, DateTime? date);
        Task<Booking?> GetBookingByIdAsync(int id);
        Task AddBookingAsync(Booking booking);
        Task UpdateBookingAsync(Booking booking);
        Task DeleteBookingAsync(Booking booking);
        Task<bool> NameExistsAsync(string name);
        Task<bool> NameExistsForOtherRoomAsync(string name, int roomId);

        Task<bool> HasOverlapAsync(int roomId, DateTime start, DateTime end);
        Task<bool> HasOverlapForOtherBookingsAsync(int roomId, DateTime start, DateTime end, int bookingId);

        Task<List<Equipment>> GetEquipmentAsync(int roomId);
        Task<List<Room>> GetAvailableRoomsAsync(DateTime start, DateTime end, int? minCapacity, string? equipment);
        Task ReplaceEquipmentAsync(int roomId, List<string> names);
    }
}