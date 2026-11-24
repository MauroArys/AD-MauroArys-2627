namespace ProjectAD_MauroArys.Dtos
{
    public class RoomDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = "";
        public int Capacity { get; set; }
        public int Floor { get; set; }

        public string Location { get; set; } = "";
    }
}
