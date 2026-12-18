using System.ComponentModel.DataAnnotations;
using QuePlan.Ranking.Api.Dtos;

namespace QuePlan.Ranking.Tests;

public class RankingValidationTests
{
    private static IList<ValidationResult> ValidarObjeto(object modelo)
    {
        var resultados = new List<ValidationResult>();
        var contexto = new ValidationContext(modelo, null, null);
        Validator.TryValidateObject(modelo, contexto, resultados, true);
        return resultados;
    }

    [Fact]
    public void RankingRequest_SinAhoraOMMayorACero_DebeFallarValidacion()
    {
        var requestInvalido = new RankingRequestDto
        {
            M = 0,
            C = 6.0,
            Ahora = null,
            Planes = new List<PlanEntradaDto?>()
        };

        var errores = ValidarObjeto(requestInvalido);

        Assert.Contains(errores, e => e.ErrorMessage!.Contains("m debe ser mayor a 0"));
        Assert.Contains(errores, e => e.ErrorMessage!.Contains("c debe estar entre 1 y 5"));
        Assert.Contains(errores, e => e.ErrorMessage!.Contains("ahora es obligatorio"));
    }

    [Fact]
    public void PlanEntrada_PromedioFueraDeRangoOVotosNegativos_DebeFallarValidacion()
    {
        var planInvalido = new PlanEntradaDto
        {
            Id = Guid.NewGuid(),
            Promedio = 7.0,
            Votos = -1,
            PublicadoEn = DateTimeOffset.UtcNow
        };

        var errores = ValidarObjeto(planInvalido);

        Assert.Contains(errores, e => e.ErrorMessage!.Contains("promedio debe estar entre 1 y 5"));
        Assert.Contains(errores, e => e.ErrorMessage!.Contains("votos debe ser mayor o igual a 0"));
    }

    [Fact]
    public void PlanEntrada_VotosCeroConPromedioNoNulo_DebeFallarValidacion()
    {
        var planInvalido = new PlanEntradaDto
        {
            Id = Guid.NewGuid(),
            Promedio = 4.5,
            Votos = 0,
            PublicadoEn = DateTimeOffset.UtcNow
        };

        var errores = ValidarObjeto(planInvalido);

        Assert.Contains(errores, e => e.ErrorMessage!.Contains("promedio debe ser null cuando votos es 0"));
    }

    [Fact]
    public void RankingRequest_PlanPublicadoDespuesDeAhora_DebeFallarValidacion()
    {
        var ahora = DateTimeOffset.UtcNow;
        var requestInvalido = new RankingRequestDto
        {
            M = 5,
            C = 4.0,
            Ahora = ahora,
            Planes = new List<PlanEntradaDto?>
            {
                new()
                {
                    Id = Guid.NewGuid(),
                    Promedio = 4.0,
                    Votos = 2,
                    PublicadoEn = ahora.AddHours(1)
                }
            }
        };

        var errores = ValidarObjeto(requestInvalido);

        Assert.Contains(errores, e => e.ErrorMessage!.Contains("no puede ser posterior a ahora"));
    }

    [Fact]
    public void RankingRequest_ConPlanNullEnLista_DebeFallarValidacion()
    {
        var requestInvalido = new RankingRequestDto
        {
            M = 5,
            C = 4.0,
            Ahora = DateTimeOffset.UtcNow,
            Planes = new List<PlanEntradaDto?> { null }
        };

        var errores = ValidarObjeto(requestInvalido);

        Assert.Contains(errores, e => e.ErrorMessage!.Contains("planes[0] no puede ser null"));
    }
}
