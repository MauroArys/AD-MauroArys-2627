using ProjectAD_MauroArys.Dtos;

namespace ProjectAD_MauroArys.Services
{
    public enum BookingError
    {
        None,
        RoomNotFound,
        InvalidTimes,
        Overlap

    }
    public class BookingResult
    {
        public BookingDto? Booking { get; set; }
        public BookingError Error { get; set; } = BookingError.None;
    }
}
