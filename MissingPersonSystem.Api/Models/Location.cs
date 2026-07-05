using System.ComponentModel.DataAnnotations;

namespace MissingPersonSystem.Api.Models
{
    public class Location
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string County { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string SubCountyOrTown { get; set; } = string.Empty;

        [StringLength(255)]
        public string SpecificLandmark { get; set; } = string.Empty;

        // Navigation property for EF Core
        public ICollection<Person> PersonsLastSeenHere { get; set; } = new List<Person>();
        public ICollection<Sighting> SightingsHere { get; set; } = new List<Sighting>();
    }
}