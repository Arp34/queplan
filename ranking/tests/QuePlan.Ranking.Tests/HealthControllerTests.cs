using Microsoft.AspNetCore.Mvc;
using QuePlan.Ranking.Api.Controllers;

namespace QuePlan.Ranking.Tests;

public class HealthControllerTests
{
    [Fact]
    public void Get_DebeRetornar200Ok()
    {
        var controller = new HealthController();

        var resultado = controller.Get();

        var okResult = Assert.IsType<OkObjectResult>(resultado);
        Assert.Equal(200, okResult.StatusCode);
    }
}
