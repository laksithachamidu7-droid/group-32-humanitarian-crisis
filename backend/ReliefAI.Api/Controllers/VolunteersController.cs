using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ReliefAI.Api.Data;
using ReliefAI.Api.Models;
using ReliefAI.Api.DTOs;

namespace ReliefAI.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class VolunteersController : ControllerBase
    {
        private readonly ReliefAIDbContext _context;

        public VolunteersController(ReliefAIDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Volunteer>>> GetVolunteers()
        {
            return await _context.Volunteers.ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Volunteer>> GetVolunteer(int id)
        {
            var volunteer = await _context.Volunteers.FindAsync(id);

            if (volunteer == null)
                return NotFound();

            return volunteer;
        }

        [HttpPost]
        public async Task<ActionResult<Volunteer>> CreateVolunteer(
            CreateVolunteerDto dto)
        {
            var exists = await _context.Volunteers
                .AnyAsync(v => v.UserId == dto.UserId);

            if (exists)
                return Conflict("User is already registered as a volunteer.");

            var volunteer = new Volunteer
            {
                UserId = dto.UserId,
                Skills = dto.Skills,
                Availability = dto.Availability,
                Location = dto.Location
            };

            _context.Volunteers.Add(volunteer);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                return Conflict("Volunteer could not be created due to a database constraint.");
            }

            return CreatedAtAction(
                nameof(GetVolunteer),
                new { id = volunteer.VolunteerId },
                volunteer);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateVolunteer(
            int id, UpdateVolunteerDto dto)
        {
            var volunteer = await _context.Volunteers.FindAsync(id);

            if (volunteer == null)
                return NotFound();

            volunteer.Skills = dto.Skills;
            volunteer.Availability = dto.Availability;
            volunteer.Location = dto.Location;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteVolunteer(int id)
        {
            var volunteer = await _context.Volunteers.FindAsync(id);

            if (volunteer == null)
                return NotFound();

            _context.Volunteers.Remove(volunteer);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                return Conflict("Volunteer could not be deleted due to a database constraint.");
            }

            return NoContent();
        }
    }
}