using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MissingPersonSystem.Api.Models
{
    public class Sighting
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public Guid PersonId { get; set; }
        
        [ForeignKey(nameof(PersonId))]
        public Person? Person { get; set; }

        [Required]
        public DateTime SightingTime { get; set; }

        [Required]
        public int LocationId { get; set; }
        
        [ForeignKey(nameof(LocationId))]
        public Location? Location { get; set; }

        [Required]
        public string Description { get; set; } = string.Empty; // "Seen wearing a red cap near the station"

        public string ReporterContact { get; set; } = string.Empty; // Optional tipster info
        
        public bool IsVerified { get; set; } = false; // Admin flag to verify tips

        public DateTime DateSubmitted { get; set; } = DateTime.UtcNow;
    }
}