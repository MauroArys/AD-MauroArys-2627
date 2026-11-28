using ProjectAD_MauroArys.Model;

namespace ProjectAD_MauroArys.Dtos
{
    public static class EquipmentMappings
    {
        public static EquipmentDto ToDto(this Equipment equipment)
        {
            return new EquipmentDto
            {
                Id = equipment.Id,
                Name = equipment.Name
            };
        }
    }
}