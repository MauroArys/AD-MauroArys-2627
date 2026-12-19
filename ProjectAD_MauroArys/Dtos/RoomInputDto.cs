using System.ComponentModel.DataAnnotations;

namespace ProjectAD_MauroArys.Dtos
{
    public class RoomInputDto : IValidatableObject
    {
        [Required(ErrorMessage = "Naam is verplicht.")]
        [StringLength(200, MinimumLength = 1, ErrorMessage = "Naam moet tussen 1 en 200 tekens zijn.")]
        public string Name { get; set; } = "";

        [Range(1, int.MaxValue, ErrorMessage = "Capacity moet groter zijn dan 0.")]
        public int Capacity { get; set; }

        [Range(0, 5, ErrorMessage = "Floor moet tussen 0 en 5 liggen.")]
        public int Floor { get; set; }

        [Required(ErrorMessage = "Location is verplicht.")]
        [StringLength(100, MinimumLength = 1, ErrorMessage = "Location moet tussen 1 en 100 tekens zijn.")]
        public string Location { get; set; } = "";

        // Optioneel: de namen van de uitrusting van deze zaal
        public List<string>? Equipment { get; set; }

        public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
        {
            var errors = new List<ValidationResult>();

            if (Equipment != null)
            {
                foreach (var name in Equipment)
                {
                    if (string.IsNullOrWhiteSpace(name) || name.Length > 100)
                    {
                        errors.Add(new ValidationResult(
                            "Elke uitrusting moet tussen 1 en 100 tekens zijn.",
                            new[] { "Equipment" }));
                        break;
                    }
                }
            }

            return errors;
        }
    }
}