using Microsoft.AspNetCore.Mvc;
using QuePlan.Ranking.Api.Dtos;

namespace QuePlan.Ranking.Api.Controllers;

[ApiController]
[Route("ranking")]
public class RankingController : ControllerBase
{
    [HttpPost]
    public ActionResult<RankingResponseDto> CalcularRanking([FromBody] RankingRequestDto request)
    {
        var resultadosEjemplo = new List<PlanResultadoDto>
        {
            new(Guid.Parse("0a000000-0000-4000-8000-00000000000a"), 4.1667, 4.1667, 0),
            new(Guid.Parse("0b000000-0000-4000-8000-00000000000b"), 4.5333, 4.5333, 0),
            new(Guid.Parse("0c000000-0000-4000-8000-00000000000c"), 4.5, 4.0, 0.5),
            new(Guid.Parse("0d000000-0000-4000-8000-00000000000d"), 3.5833, 3.3333, 0.25),
            new(Guid.Parse("0e000000-0000-4000-8000-00000000000e"), 4.0, 4.0, 0)
        };

        return Ok(new RankingResponseDto(resultadosEjemplo));
    }
}
