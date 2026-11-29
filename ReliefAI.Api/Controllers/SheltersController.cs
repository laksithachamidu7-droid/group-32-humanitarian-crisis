using Microsoft.AspNetCore.Authorization;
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
    public class SheltersController : ControllerBase
    {
        private readonly ReliefAIDbContext _context;

        public SheltersController(ReliefAIDbContext context)
        {
            _context = context;
        }

        // GET: api/Shelters
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Shelter>>> GetShelters()
        {
            return await _context.Shelters.ToListAsync();
        }

        // GET: api/Shelters/available
[HttpGet("available")]
public async Task<IActionResult> GetAvailableShelters()
{
    var shelters = await _context.Shelters
        .AsNoTracking()
        .Where(s => s.CurrentOccupancy < s.Capacity)
        .Select(s => new
        {
            s.ShelterId,
            s.ShelterName,
            s.Location,
            s.Latitude,
            s.Longitude,
            s.Capacity,
            s.CurrentOccupancy,
            AvailableCapacity =
                s.Capacity - s.CurrentOccupancy
        })
        .ToListAsync();

    return Ok(shelters);
}

        // GET: api/Shelters/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Shelter>> GetShelter(int id)
        {
            var shelter = await _context.Shelters.FindAsync(id);

            if (shelter == null)
            {
                return NotFound();
            }

            return shelter;
        }

        // POST: api/Shelters
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Shelter>> CreateShelter(
            CreateShelterDto dto)
        {
            if (dto.CurrentOccupancy > dto.Capacity)
            {
                return BadRequest(
                    "Current occupancy cannot exceed capacity.");
            }

            var shelter = new Shelter
            {
                ShelterName = dto.ShelterName,
                Location = dto.Location,
                Latitude = dto.Latitude,
                Longitude = dto.Longitude,
                Capacity = dto.Capacity,
                CurrentOccupancy = dto.CurrentOccupancy
            };

            _context.Shelters.Add(shelter);
            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetShelter),
                new { id = shelter.ShelterId },
                shelter);
        }

        // PUT: api/Shelters/5
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateShelter(
            int id, UpdateShelterDto dto)
        {
            var shelter = await _context.Shelters.FindAsync(id);

            if (shelter == null)
            {
                return NotFound();
            }

            if (dto.CurrentOccupancy > dto.Capacity)
            {
                return BadRequest(
                    "Current occupancy cannot exceed capacity.");
            }

            shelter.ShelterName = dto.ShelterName;
            shelter.Location = dto.Location;
            shelter.Latitude = dto.Latitude;
            shelter.Longitude = dto.Longitude;
            shelter.Capacity = dto.Capacity;
            shelter.CurrentOccupancy = dto.CurrentOccupancy;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/Shelters/5
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteShelter(int id)
        {
            var shelter = await _context.Shelters.FindAsync(id);

            if (shelter == null)
            {
                return NotFound();
            }

            _context.Shelters.Remove(shelter);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                return Conflict(
                    "Shelter could not be deleted due to a database constraint.");
            }

            return NoContent();
        }
    }
}