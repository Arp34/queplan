using System.ComponentModel.DataAnnotations;

namespace QuePlan.Ranking.Api.Dtos;

public class RankingRequestDto : IValidatableObject
{
    [Required(ErrorMessage = "m es obligatorio")]
    [Range(double.Epsilon, double.MaxValue, ErrorMessage = "m debe ser mayor a 0")]
    public double? M { get; set; }

    [Required(ErrorMessage = "c es obligatorio")]
    [Range(1.0, 5.0, ErrorMessage = "c debe estar entre 1 y 5")]
    public double? C { get; set; }

    [Required(ErrorMessage = "ahora es obligatorio")]
    public DateTimeOffset? Ahora { get; set; }

    [Required(ErrorMessage = "planes es obligatorio")]
    [MaxLength(1000, ErrorMessage = "planes no puede tener más de 1000 elementos")]
    public List<PlanEntradaDto?>? Planes { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (Ahora is null || Planes is null)
        {
            yield break;
        }

        for (int i = 0; i < Planes.Count; i++)
        {
            var plan = Planes[i];
            if (plan is null)
            {
                yield return new ValidationResult($"planes[{i}] no puede ser null", new[] { $"Planes[{i}]" });
                continue;
            }

            if (plan.PublicadoEn is not null && plan.PublicadoEn > Ahora)
            {
                yield return new ValidationResult(
                    $"planes[{i}].publicadoEn no puede ser posterior a ahora",
                    new[] { $"Planes[{i}].PublicadoEn" }
                );
            }
        }
    }
}
