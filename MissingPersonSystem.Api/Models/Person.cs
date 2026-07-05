using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MissingPersonSystem.Api.Models
{
    public class Person
    {
        [Key]
        public Guid Id { get; set; } // Using Guid makes it secure and scalable for public URLs

        [Required]
        [StringLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        public int Age { get; set; }

        [Required]
        [StringLength(10)]
        public string Gender { get; set; } = string.Empty;

        [Required]
        public DateTime DateMissing { get; set; }

        public string PhysicalDescription { get; set; } = string.Empty;
        
        public string PrimaryPhotoUrl { get; set; } = string.Empty; // Path to stored image asset

        [Required]
        public CaseStatus Status { get; set; } = CaseStatus.Reported;

        // Foreign Key for Last Seen Location
        [Required]
        public int LastSeenLocationId { get; set; }
        
        [ForeignKey(nameof(LastSeenLocationId))]
        public Location? LastSeenLocation { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigation property for community sightings
        public ICollection<Sighting> Sightings { get; set; } = new List<Sighting>();
    }
}