using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using ReliefAI.Api.Data;
using ReliefAI.Api.Models;
using ReliefAI.Api.Services;

namespace ReliefAI.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AIRecommendationsController : ControllerBase
{
    private readonly AIRecommendationService _service;
    private readonly ReliefAIDbContext _context;

    public AIRecommendationsController(
        AIRecommendationService service,
        ReliefAIDbContext context)
    {
        _service = service;
        _context = context;
    }

    [HttpPost("{requestId:int}/generate")]
    public async Task<IActionResult> Generate(int requestId)
    {
        var result = await _service.GenerateAsync(requestId);

        if (result == null)
            return NotFound("Assistance request not found.");

        var recommendation = new Airecommendation
        {
            RequestId = requestId,
            Recommendation = JsonSerializer.Serialize(result),
            CreatedAt = DateTime.UtcNow
        };

        _context.Airecommendations.Add(recommendation);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            recommendationId = recommendation.RecommendationId,
            result
        });
    }

    [HttpGet("{requestId:int}")]
    public async Task<IActionResult> GetRecommendations(int requestId)
    {
        var exists = await _context.AssistanceRequests
            .AnyAsync(r => r.RequestId == requestId);

        if (!exists)
            return NotFound("Assistance request not found.");

        var recommendations = await _context.Airecommendations
            .AsNoTracking()
            .Where(r => r.RequestId == requestId)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new
            {
                r.RecommendationId,
                r.RequestId,
                r.Recommendation,
                r.CreatedAt
            })
            .ToListAsync();

        return Ok(recommendations);
    }
}
