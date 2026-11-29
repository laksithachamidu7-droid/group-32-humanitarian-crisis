using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ReliefAI.Api.Data;
using ReliefAI.Api.Models;
using ReliefAI.Api.DTOs;

namespace ReliefAI.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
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
        [Authorize(Roles = "Admin,Volunteer")]
        public async Task<ActionResult<Volunteer>> CreateVolunteer(
            CreateVolunteerDto dto)
        {
            if (!User.IsInRole("Admin"))
{
    if (!int.TryParse(
        User.FindFirst(ClaimTypes.NameIdentifier)?.Value,
        out int userId))
    {
        return Unauthorized();
    }

    if (dto.UserId != userId)
    {
        return Forbid();
    }
}
            var targetUser = await _context.Users
     .AsNoTracking()
     .Include(u => u.Role)
     .FirstOrDefaultAsync(u => u.UserId == dto.UserId);

            if (targetUser == null)
            {
                return NotFound("User not found.");
            }

            if (targetUser.Role?.RoleName != "Volunteer")
            {
                return BadRequest("User must have the Volunteer role.");
            }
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
        [Authorize(Roles = "Admin,Volunteer")]
        public async Task<IActionResult> UpdateVolunteer(
            int id, UpdateVolunteerDto dto)
        {
            var volunteer = await _context.Volunteers.FindAsync(id);

            if (volunteer == null)
                return NotFound();
                if (!User.IsInRole("Admin"))
{
    if (!int.TryParse(
        User.FindFirst(ClaimTypes.NameIdentifier)?.Value,
        out int userId))
    {
        return Unauthorized();
    }

    if (volunteer.UserId != userId)
    {
        return Forbid();
    }
}

            volunteer.Skills = dto.Skills;
            volunteer.Availability = dto.Availability;
            volunteer.Location = dto.Location;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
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