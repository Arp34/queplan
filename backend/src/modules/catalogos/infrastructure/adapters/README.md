# infrastructure/adapters

Aquí van los **clientes de servicios externos** que implementan un puerto de `application/ports`:
el servicio C# de ranking, el proveedor de IA, Cloudinary…

El módulo `catalogos` no habla con ningún servicio externo, por eso esta carpeta solo tiene esta guía.
Ejemplo de cómo se vería en el módulo `ranking` (issue #17):

```ts
// infrastructure/adapters/http-ranking.adapter.ts
@Injectable()
export class HttpRankingAdapter implements RankingPort {
  async calcular(entrada: EntradaRanking): Promise<ResultadoRanking> {
    // llamada HTTP al servicio C# con timeout de 2 s
  }
}
```

Regla: el caso de uso **nunca** importa el adaptador; importa el puerto y NestJS inyecta el adaptador.
