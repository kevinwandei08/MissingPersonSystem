using Microsoft.EntityFrameworkCore;
using MissingPersonSystem.Api.Models;

namespace MissingPersonSystem.Api.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // These DbSets represent our database tables
        public DbSet<Person> Persons { get; set; }
        public DbSet<Location> Locations { get; set; }
        public DbSet<Sighting> Sightings { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configure Enum to be stored as a string or integer in the DB
            modelBuilder.Entity<Person>()
                .Property(p => p.Status)
                .HasConversion<int>(); 
        }
    }
}