using ProjectAD_MauroArys.Model;

namespace ProjectAD_MauroArys.Dtos
{
    public static class RoomMappings
    {
        public static RoomDto ToDto(this Room room)
        {
            return new RoomDto
            {
                Id = room.Id,
                Name = room.Name,
                Capacity = room.Capacity,
                Floor = room.Floor,
                Location = room.Location,
            };
        }

        public static RoomDetailDto ToDetailDto(this Room room)
        {
            return new RoomDetailDto
            {
                Id = room.Id,
                Name = room.Name,
                Capacity = room.Capacity,
                Floor = room.Floor,
                Location = room.Location,
                Bookings = room.Bookings.Select(b => b.ToDto()).ToList()
            };
        }

        public static Room ToEntity(this RoomInputDto dto)
        {
            var room = new Room
            {
                Name = dto.Name,
                Capacity = dto.Capacity,
                Floor = dto.Floor,
                Location = dto.Location,
            };

            foreach (var name in dto.GetEquipmentNames())
            {
                room.Equipment.Add(new Equipment { Name = name });
            }

            return room;
        }

       
        public static List<string> GetEquipmentNames(this RoomInputDto dto)
        {
            var names = new List<string>();

            if (dto.Equipment == null)
            {
                return names;
            }

            foreach (var item in dto.Equipment)
            {
                var name = item.Trim();
                var exists = names.Any(n => n.ToLower() == name.ToLower());

                if (name != "" && !exists)
                {
                    names.Add(name);
                }
            }

            return names;
        }
    }
}