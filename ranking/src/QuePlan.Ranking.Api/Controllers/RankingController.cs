using Microsoft.AspNetCore.Mvc;
using QuePlan.Ranking.Api.Dtos;
using QuePlan.Ranking.Domain;

namespace QuePlan.Ranking.Api.Controllers;

[ApiController]
[Route("ranking")]
public class RankingController : ControllerBase
{
    [HttpPost]
    public ActionResult<RankingResponseDto> CalcularRanking([FromBody] RankingRequestDto request)
    {
        var planesDominio = request.Planes!
            .Select(p => new DatosPlanRanking(
                p.Id!.Value,
                p.Promedio,
                p.Votos!.Value,
                p.PublicadoEn!.Value))
            .ToList();

        var resultadosDominio = RankingCalculator.Calcular(
            request.M!.Value,
            request.C!.Value,
            request.Ahora!.Value,
            planesDominio);

        var resultadosDto = resultadosDominio
            .Select(r => new PlanResultadoDto(r.Id, r.Puntaje, r.Bayes, r.Novedad))
            .ToList();

        return Ok(new RankingResponseDto(resultadosDto));
    }
}
