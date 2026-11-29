using System.ComponentModel.DataAnnotations;

namespace ReliefAI.Api.DTOs
{
    public class UpdateVolunteerDto
    {
        [StringLength(300)]
        public string? Skills { get; set; }

        [StringLength(50)]
        public string? Availability { get; set; }

        [StringLength(200)]
        public string? Location { get; set; }
    }
}