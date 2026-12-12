using System.ComponentModel.DataAnnotations;

namespace QuePlan.Ranking.Api.Dtos;

public class PlanEntradaDto : IValidatableObject
{
    [Required(ErrorMessage = "id es obligatorio")]
    public Guid? Id { get; set; }

    [Range(1.0, 5.0, ErrorMessage = "promedio debe estar entre 1 y 5")]
    public double? Promedio { get; set; }

    [Required(ErrorMessage = "votos es obligatorio")]
    [Range(0, int.MaxValue, ErrorMessage = "votos debe ser mayor o igual a 0")]
    public int? Votos { get; set; }

    [Required(ErrorMessage = "publicadoEn es obligatorio")]
    public DateTimeOffset? PublicadoEn { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (Id == Guid.Empty)
        {
            yield return new ValidationResult("id no puede ser un UUID vacío", new[] { nameof(Id) });
        }

        if (Votos == 0 && Promedio is not null)
        {
            yield return new ValidationResult("promedio debe ser null cuando votos es 0", new[] { nameof(Promedio) });
        }

        if (Votos > 0 && Promedio is null)
        {
            yield return new ValidationResult("promedio es obligatorio cuando votos es mayor a 0", new[] { nameof(Promedio) });
        }
    }
}
