using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProjectAD_MauroArys.Dtos;
using ProjectAD_MauroArys.Services;

namespace ProjectAD_MauroArys.Controllers
{
    [ApiController]
    [Route("rooms")]
    public class RoomsController : ControllerBase
    {
        private readonly IRoomService _service;

        public RoomsController(IRoomService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] RoomQueryDto query)
        {
            var rooms = await _service.GetAllAsync(query);
            return Ok(rooms);
        }

        [HttpGet("available")]
        public async Task<IActionResult> GetAvailable(DateTime? start, DateTime? end, int? minCapacity, string? equipment)
        {
            if (start == null || end == null)
            {
                return Problem(
                    title: "Start en End zijn verplicht",
                    statusCode: StatusCodes.Status400BadRequest);
            }

            if (end <= start)
            {
                return Problem(
                    title: "End moet na Start liggen",
                    statusCode: StatusCodes.Status400BadRequest);
            }

            var rooms = await _service.GetAvailableRoomsAsync(start.Value, end.Value, minCapacity, equipment);
            return Ok(rooms);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var room = await _service.GetByIdAsync(id);
            if (room is null)
            {
                return NotFound();
            }
                
            return Ok(room);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> Create(RoomInputDto dto)
        {
            var created = await _service.CreateAsync(dto);
            if (created is null)
            {
                return Problem(
                    title: "Er bestaat al een vergaderruimte met deze naam",
                    statusCode: StatusCodes.Status409Conflict);
            }

            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, RoomInputDto dto)
        {
            var result = await _service.UpdateAsync(id, dto);

            switch (result)
            {
                case RoomUpdateResult.NotFound:
                    return NotFound();

                case RoomUpdateResult.DuplicateName:
                    return Problem(
                        title: "Er bestaat al een vergaderruimte met deze naam",
                        statusCode: StatusCodes.Status409Conflict);
            }

            return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var success = await _service.DeleteAsync(id);
            if (!success)
            {
                return NotFound();
            }
                

            return NoContent();
        }

        [HttpGet("{id}/equipment")]
        public async Task<IActionResult> GetEquipment(int id)
        {
            var equipment = await _service.GetEquipmentAsync(id);

            if (equipment is null)
            {
                return NotFound();
            }
                
            return Ok(equipment);
        }


    }

}
