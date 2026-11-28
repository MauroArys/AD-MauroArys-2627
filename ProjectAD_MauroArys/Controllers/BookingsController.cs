using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProjectAD_MauroArys.Dtos;
using ProjectAD_MauroArys.Services;

namespace ProjectAD_MauroArys.Controllers
{
    [ApiController]
    [Route("rooms/{roomId}/bookings")]
    public class BookingsController : ControllerBase
    {
        private readonly IRoomService _service;

        public BookingsController(IRoomService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll(int roomId)
        {
            var bookings = await _service.GetBookingsAsync(roomId);
            if (bookings is null)
            {
                return NotFound();
            }

            return Ok(bookings);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int roomId, int id)
        {
            var booking = await _service.GetBookingAsync(roomId, id);
            if (booking is null)
            {
                return NotFound();
            }

            return Ok(booking);
        }

        [Authorize]
        [HttpPost]
        public async Task<IActionResult> Create(int roomId, BookingInputDto dto)
        {
            var result = await _service.AddBookingAsync(roomId, dto, User.Identity!.Name!);

            return result.Error switch
            {
                BookingError.RoomNotFound => Problem(
                    title: "Vergaderzaal niet gevonden",
                    statusCode: StatusCodes.Status404NotFound),
                BookingError.InvalidTimes => Problem(
                    title: "EndTime moet na StartTime liggen",
                    statusCode: StatusCodes.Status400BadRequest),
                BookingError.Overlap => Problem(
                    title: "De zaal is al geboekt in deze periode",
                    statusCode: StatusCodes.Status409Conflict),
                _ => CreatedAtAction(nameof(GetById),
                        new { roomId, id = result.Booking!.Id }, result.Booking)
            };
        }

        [Authorize]
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int roomId, int id)
        {
            var success = await _service.DeleteBookingAsync(roomId, id);
            if (!success)
            {
                return NotFound();
            }

            return NoContent();
        }
    }
}