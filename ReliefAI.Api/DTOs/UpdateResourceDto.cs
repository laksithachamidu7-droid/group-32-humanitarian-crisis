using System.ComponentModel.DataAnnotations;

namespace ReliefAI.Api.DTOs
{
    public class UpdateResourceDto
    {
        [Required]
        public string ResourceName { get; set; } = string.Empty;

        [Required]
        public string Category { get; set; } = string.Empty;

        [Required]
        [Range(0, int.MaxValue)]
        public int? Quantity { get; set; }

        [Required]
        public string Unit { get; set; } = string.Empty;

        [Required]
        public string Location { get; set; } = string.Empty;
    }
}