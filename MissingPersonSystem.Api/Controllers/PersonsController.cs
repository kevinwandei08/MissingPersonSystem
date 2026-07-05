using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MissingPersonSystem.Api.Data;
using MissingPersonSystem.Api.Models;

namespace MissingPersonSystem.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PersonsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public PersonsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // 1. GET: api/persons (With Advanced Search and Filter)
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Person>>> GetMissingPersons(
            [FromQuery] string? name = null,
            [FromQuery] string? town = null,
            [FromQuery] int? status = null)
        {
            var query = _context.Persons
                .Include(p => p.LastSeenLocation)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(name))
            {
                query = query.Where(p => p.FullName.Contains(name));
            }

            if (!string.IsNullOrWhiteSpace(town))
            {
                // Fixed warning CS8602 by adding a null check on LastSeenLocation
                query = query.Where(p => p.LastSeenLocation != null && p.LastSeenLocation.SubCountyOrTown.Contains(town));
            }

            if (status.HasValue)
            {
                query = query.Where(p => (int)p.Status == status.Value);
            }

            return await query.ToListAsync();
        }

        // 2. POST: api/persons (Report a new missing person)
        [HttpPost]
        public async Task<ActionResult<Person>> ReportPerson(Person person)
        {
            person.Id = Guid.NewGuid();
            person.CreatedAt = DateTime.UtcNow;
            person.UpdatedAt = DateTime.UtcNow;

            _context.Persons.Add(person);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetMissingPersons), new { id = person.Id }, person);
        }

        // 3. PUT: api/persons/{id}/status (Update Case Status)
        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateStatus(Guid id, [FromQuery] int newStatus)
        {
            var person = await _context.Persons.FindAsync(id);
            if (person == null)
            {
                return NotFound(new { message = "Missing person case not found." });
            }

            person.Status = (CaseStatus)newStatus;
            person.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Case status updated successfully.", currentStatus = person.Status });
        }

        // 4. POST: api/persons/sightings (Report a community sighting)
        [HttpPost("sightings")]
        public async Task<ActionResult<Sighting>> ReportSighting(Sighting sighting)
        {
            // Verify the missing person exists before logging a sighting
            var personExists = await _context.Persons.AnyAsync(p => p.Id == sighting.PersonId);
            if (!personExists)
            {
                return BadRequest(new { message = "Cannot log sighting. Invalid Person ID." });
            }

            // Fixed: Let MySQL handle the integer auto-increment Id. 
            // Fixed: Assigned properties to match your model structure exactly.
            sighting.DateSubmitted = DateTime.UtcNow;

            _context.Sightings.Add(sighting);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Sighting successfully reported to authorities.", sighting });
        }
    }
}