using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ReliefAI.Api.Data;
using ReliefAI.Api.Models;
using ReliefAI.Api.DTOs;

namespace ReliefAI.Api.Controllers
{
    [ApiController]
    [Authorize]
    [Route("api/[controller]")]
    public class ResourcesController : ControllerBase
    {
        private readonly ReliefAIDbContext _context;

        public ResourcesController(ReliefAIDbContext context)
        {
            _context = context;
        }

        // GET: api/Resources
        [HttpGet]
        public async Task<IActionResult> GetResources()
        {
            var resources = await _context.Resources
                .AsNoTracking()
                .ToListAsync();

            return Ok(resources);
        }

        // GET: api/Resources/1
        [HttpGet("{id}")]
        [ProducesResponseType(typeof(Resource), 200)]
        [ProducesResponseType(404)]
        public async Task<IActionResult> GetResource(int id)
        {
            var resource = await _context.Resources
                .AsNoTracking()
                .FirstOrDefaultAsync(r => r.ResourceId == id);

            if (resource == null)
            {
                return NotFound();
            }

            return Ok(resource);
        }
      [HttpPost]
      [Authorize(Roles = "Admin")]
public async Task<IActionResult> CreateResource(CreateResourceDto dto)
{
    if (!dto.Quantity.HasValue)
{
    return BadRequest("Quantity is required.");
}
    var resource = new Resource
    {
        ResourceName = dto.ResourceName,
        Category = dto.Category,
        Quantity = dto.Quantity.Value,
        Unit = dto.Unit,
        Location = dto.Location
    };

    _context.Resources.Add(resource);

    await _context.SaveChangesAsync();

    return CreatedAtAction(
        nameof(GetResource),
        new { id = resource.ResourceId },
        resource
    );
}

// PUT: api/Resources/9
[HttpPut("{id}")]
[Authorize(Roles = "Admin")]
[ProducesResponseType(204)]
[ProducesResponseType(400)]
[ProducesResponseType(404)]
public async Task<IActionResult> UpdateResource(
    int id, UpdateResourceDto dto)
{
    var resource = await _context.Resources
        .FirstOrDefaultAsync(r => r.ResourceId == id);

    if (resource == null)
    {
        return NotFound();
    }

    if (!dto.Quantity.HasValue)
    {
        return BadRequest("Quantity is required.");
    }

    resource.ResourceName = dto.ResourceName;
    resource.Category = dto.Category;
    resource.Quantity = dto.Quantity.Value;
    resource.Unit = dto.Unit;
    resource.Location = dto.Location;

    await _context.SaveChangesAsync();

    return NoContent();
}

// DELETE: api/Resources/9
[HttpDelete("{id}")]
[Authorize(Roles = "Admin")]
[ProducesResponseType(204)]
[ProducesResponseType(404)]
[ProducesResponseType(409)]
public async Task<IActionResult> DeleteResource(int id)
{
    var resource = await _context.Resources
        .FirstOrDefaultAsync(r => r.ResourceId == id);

    if (resource == null)
    {
        return NotFound();
    }

    _context.Resources.Remove(resource);

    try
    {
        await _context.SaveChangesAsync();
    }
    catch (DbUpdateException ex)
        when (ex.InnerException is Microsoft.Data.SqlClient.SqlException sqlEx
              && sqlEx.Number == 547)
    {
        return Conflict("This resource is referenced by another record and cannot be deleted.");
    }

    return NoContent();
}
    }
}