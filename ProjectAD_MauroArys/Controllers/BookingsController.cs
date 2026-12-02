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
        public async Task<IActionResult> GetAll(int roomId, [FromQuery] DateTime? date)
        {
            var bookings = await _service.GetBookingsAsync(roomId, date);
            if (bookings == null)
            {
                return NotFound();
            }

            return Ok(bookings);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int roomId, int id)
        {
            var booking = await _service.GetBookingAsync(roomId, id);
            if (booking == null)
            {
                return NotFound();
            }

            return Ok(booking);
        }

        [Authorize]
        [HttpPost]
        public async Task<IActionResult> Create(int roomId, BookingInputDto dto)
        {
            var userName = User.Identity!.Name!;
            var result = await _service.AddBookingAsync(roomId, dto, userName);

            switch (result.Error)
            {
                case BookingError.RoomNotFound:
                    return Problem(
                        title: "Vergaderzaal niet gevonden",
                        statusCode: StatusCodes.Status404NotFound);

                case BookingError.InvalidTimes:
                    return Problem(
                        title: "EndTime moet na StartTime liggen",
                        statusCode: StatusCodes.Status400BadRequest);

                case BookingError.Overlap:
                    return Problem(
                        title: "De zaal is al geboekt in deze periode",
                        statusCode: StatusCodes.Status409Conflict);
            }

            return CreatedAtAction(nameof(GetById),
                new { roomId = roomId, id = result.Booking!.Id }, result.Booking);
        }

        [Authorize]
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int roomId, int id, BookingInputDto dto)
        {
            var userName = User.Identity!.Name!;
            //Zorgt ervoor dat een admin alle bookingen kan verwijderen en een gebruiker enkel zijn eigen booking!
            var isAdmin = User.IsInRole("Admin");
            var result = await _service.UpdateBookingAsync(roomId, id, dto, userName, isAdmin);

            switch (result.Error)
            {
                case BookingError.BookingNotFound:
                    return Problem(
                        title: "Reservering niet gevonden",
                        statusCode: StatusCodes.Status404NotFound);

                case BookingError.Forbidden:
                    return Problem(
                        title: "Je kan enkel je eigen reservering wijzigen",
                        statusCode: StatusCodes.Status403Forbidden);

                case BookingError.InvalidTimes:
                    return Problem(
                        title: "EndTime moet na StartTime liggen",
                        statusCode: StatusCodes.Status400BadRequest);

                case BookingError.Overlap:
                    return Problem(
                        title: "De zaal is al geboekt in deze periode",
                        statusCode: StatusCodes.Status409Conflict);
            }

            return NoContent();
        }

        [Authorize]
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int roomId, int id)
        {
            var userName = User.Identity!.Name!;
            //Zorgt ervoor dat een admin alle bookingen kan verwijderen en een gebruiker enkel zijn eigen booking!
            var isAdmin = User.IsInRole("Admin");
            var result = await _service.DeleteBookingAsync(roomId, id, userName, isAdmin);

            switch (result.Error)
            {
                case BookingError.BookingNotFound:
                    return Problem(
                        title: "Reservering niet gevonden",
                        statusCode: StatusCodes.Status404NotFound);

                case BookingError.Forbidden:
                    return Problem(
                        title: "Je kan enkel je eigen reservering verwijderen",
                        statusCode: StatusCodes.Status403Forbidden);
            }

            return NoContent();
        }
    }
}