//grafico de linea 

d3.csv("datos/temperatura_global_anual.csv").then(data => {
    const datosFiltrados = data.map(d => ({
      year: +d.Year,
      valor: +d.AvgTemperatureChange
    }));
    console.log(datosFiltrados);
    crearGrafico(datosFiltrados);
  });
  
  function crearGrafico(datos) {
    const ancho = 800;
    const alto = 500;
  
    d3.select("#grafico-global-anual").selectAll("*").remove();
  
    const svg = d3.select("#grafico-global-anual")
      .append("svg")
      .attr("width", ancho)
      .attr("height", alto);
  
    // Escalas 
    const x = d3.scaleLinear()
      .domain(d3.extent(datos, d => d.year))
      .range([50, ancho - 50]);
  
    const y = d3.scaleLinear()
      .domain([d3.min(datos, d => d.valor) - 0.2, d3.max(datos, d => d.valor) + 0.2])
      .range([alto - 50, 50]);
  
    // rejilla vertical (eje Y)
    svg.append("g")
      .attr("class", "grid")
      .attr("transform", `translate(50,0)`) 
      .call(d3.axisLeft(y)
        .ticks(10)
        .tickSize(-(ancho - 100)) 
        .tickFormat('')
      )
      .selectAll("line")
      .attr("stroke", "#00ffff33")
      .attr("stroke-dasharray", "4 4");
  
    // rejilla horizontal (eje X)
    svg.append("g")
      .attr("class", "grid")
      .attr("transform", `translate(0,${alto - 50})`) 
      .call(d3.axisBottom(x)
        .ticks(10)
        .tickSize(-(alto - 100)) 
        .tickFormat('')
      )
      .selectAll("line")
      .attr("stroke", "#00ffff33")
      .attr("stroke-dasharray", "4 4");
  
    // Línea de temperatura
    const linea = d3.line()
      .x(d => x(d.year))
      .y(d => y(d.valor));
  
    const path = svg.append("path")
    .datum(datos)
    .attr("fill", "none")
    .attr("stroke", "#00ffff")
    .attr("stroke-width", 2)
    .attr("d", linea);

    // Transición línea (dibujado animado)
    const totalLength = path.node().getTotalLength();
    
    path
    .attr("stroke-dasharray", `${totalLength} ${totalLength}`)
    .attr("stroke-dashoffset", totalLength)
    .transition()
    .duration(2000)
    .ease(d3.easeLinear)
    .attr("stroke-dashoffset", 0);

    // Eje X
    svg.append("g")
      .attr("transform", `translate(0,${alto - 50})`)
      .call(d3.axisBottom(x).ticks(10).tickFormat(d3.format("d")))
      .selectAll("text")
      .style("fill", "white");
  
    // Eje Y
    svg.append("g")
      .attr("transform", `translate(50,0)`)
      .call(d3.axisLeft(y))
      .selectAll("text")
      .style("fill", "white");

      const tooltip = d3.select("body").append("div")
      .attr("class", "tooltip")
      .style("position", "absolute")
      .style("background-color", "#222")
      .style("color", "#00ffff")
      .style("padding", "6px")
      .style("border-radius", "4px")
      .style("pointer-events", "none")
      .style("opacity", 0);
      
    //Círculos en cada punto
    svg.selectAll("circle")
    .data(datos)
    .enter()
    .append("circle")
    .attr("cx", d => x(d.year))
    .attr("cy", d => y(d.valor))
    .attr("r", 4)
    .attr("fill", "#00ffff")
    .on("mouseover", function (event, d) {
        tooltip.transition()
        .duration(300)
        .style("opacity", 1);

        tooltip.html(`Año: ${d.year}<br>Temp: ${d.valor.toFixed(2)} °C`)
        .style("left", (event.pageX + 15) + "px")
        .style("top", (event.pageY - 30) + "px");
    })
    .on("mousemove", function (event) {
        tooltip.style("left", (event.pageX + 15) + "px")
        .style("top", (event.pageY - 30) + "px");
    })
    .on("mouseout", function () {
        tooltip.transition()
        .duration(400)
        .style("opacity", 0);
    });


      svg.append("rect")
      .attr("x", ancho - 300)
      .attr("y", 485)
      .attr("width", 18)
      .attr("height", 18)
      .attr("fill", "#00ffff");

      svg.append("text")
      .attr("x", ancho - 270)
      .attr("y", 500)
      .style("fill", "white")
      .style("font-size", "14px")
      .text("Cambio anual de temperatura (°C)");

    // Título
    svg.append("text")
      .attr("x", ancho / 2)
      .attr("y", 15)
      .attr("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "18px")
      .text("Cambio Global de Temperatura (1961–2019)");
  }
  



  //mapa global de calentamiento ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

  const ancho = 900;
  const alto = 600;

const svg = d3.select("#grafico-mapa")
  .append("svg")
  .attr("width", ancho)
  .attr("height", alto);

// Proyección y path para el mapa
const projection = d3.geoMercator()
  .scale(140)
  .translate([ancho / 2, alto / 1.5]);

const path = d3.geoPath().projection(projection);

// Escala de color para la temperatura
const colorScale = d3.scaleSequential()
  .interpolator(d3.interpolateRdYlBu) 
  .domain([2, -2]);  // ajusta según rango de temperatura

  
// Tooltip básico
const tooltip = d3.select("body").append("div")
  .attr("class", "tooltip")
  .style("position", "absolute")
  .style("background", "#222")
  .style("color", "#fff")
  .style("padding", "6px")
  .style("border-radius", "4px")
  .style("opacity", 0);

// Carga de GeoJSON y CSV
Promise.all([
  d3.json("datos/world-geojson.json"),
  d3.csv("datos/temperature_by_country_avg.csv")
]).then(([geojson, data]) => {
  
  
  const tempMap = new Map();
  data.forEach(d => {
    tempMap.set(d.Country + "-" + d.Year, +d.TemperatureChange);
  });
  
  // Año inicial para mostrar
  let year = 2019;

  const slider = d3.select("#anioRange");
  const label = d3.select("#anioSeleccionado");

  slider.on("input", function() {
    year = +this.value;
    label.text(year);
    actualizarMapa(year);
});
function actualizarMapa(year) {
    const paths = svg.selectAll("path")
      .data(geojson.features)
      .join("path")
      .attr("d", path)
      .attr("stroke", "#222");
  
    paths.transition()
      .duration(500)
      .attr("fill", d => {
        const temp = tempMap.get(d.properties.name + "-" + year);
        return temp != null ? colorScale(temp) : "#ccc";
      });
  
    paths.on("mouseover", (event, d) => {
        const temp = tempMap.get(d.properties.name + "-" + year);
        tooltip.transition().duration(200).style("opacity", 0.9);
        tooltip.html(
          `<strong>${d.properties.name}</strong><br/>` +
          (temp != null ? `Cambio: ${temp.toFixed(2)} °C` : "Dato no disponible")
        )
        .style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY - 28) + "px");
      })
      .on("mouseout", () => tooltip.transition().duration(500).style("opacity", 0));

      svg.select(".leyenda").raise();
  }
  
  // Leyenda: colores y explicación
const leyenda = svg.append("g")
.attr("class", "leyenda")
.attr("transform", `translate(${ancho - 220}, ${alto - 90})`);

const legendWidth = 150;
const legendHeight = 10;

const defs = svg.append("defs");

const linearGradient = defs.append("linearGradient")
.attr("id", "gradient")
.attr("x1", "0%")
.attr("y1", "0%")
.attr("x2", "100%")
.attr("y2", "0%");

linearGradient.append("stop")
.attr("offset", "0%")
.attr("stop-color", d3.interpolateRdYlBu(1)); // Azul (frío)

linearGradient.append("stop")
.attr("offset", "50%")
.attr("stop-color", d3.interpolateRdYlBu(0.5)); // Amarillo (medio)

linearGradient.append("stop")
.attr("offset", "100%")
.attr("stop-color", d3.interpolateRdYlBu(0)); // Rojo (caliente)

leyenda.append("rect")
.attr("width", legendWidth)
.attr("height", legendHeight)
.style("fill", "url(#gradient)")
.style("stroke", "white")
.style("stroke-width", 0.5);

leyenda.append("text")
.attr("x", 0)
.attr("y", legendHeight + 15)
.style("fill", "white")
.style("font-size", "12px")
.text("-2 °C");

leyenda.append("text")
.attr("x", legendWidth)
.attr("y", legendHeight + 15)
.style("fill", "white")
.style("font-size", "12px")
.attr("text-anchor", "end")
.text("+2 °C");

leyenda.append("rect")
.attr("x", 0)
.attr("y", legendHeight + 35)
.attr("width", 18)
.attr("height", 18)
.attr("fill", "#ccc")
.style("stroke", "white")
.style("stroke-width", 0.5);

leyenda.append("text")
.attr("x", 25)
.attr("y", legendHeight + 50)
.style("fill", "white")
.style("font-size", "12px")
.text("Datos no disponibles");

leyenda.raise();

})




//Comparación de Temperatura por Países +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

Promise.all([
    d3.csv("datos/temperature_by_country_avg.csv")
  ]).then(([data]) => {
    const paises = Array.from(new Set(data.map(d => d.Country))).sort();
  
    const sel1 = d3.select("#pais1");
    const sel2 = d3.select("#pais2");
    const sel3 = d3.select("#pais3");
  
    function llenarSelects() {
      [sel1, sel2, sel3].forEach(select => {
        select.selectAll("option")
          .data(paises)
          .join("option")
          .attr("value", d => d)
          .text(d => d);
      });
    }
    llenarSelects();
  
    const ancho = 900;
    const alto = 400;
    const margin = { top: 40, right: 120, bottom: 60, left: 70 };
  
    const svg = d3.select("#grafico-comparacion")
      .append("svg")
      .attr("width", ancho)
      .attr("height", alto);
  
    const graficoWidth = ancho - margin.left - margin.right;
    const graficoHeight = alto - margin.top - margin.bottom;
  
    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);
  
    const x = d3.scaleLinear()
      .domain([1961, 2019])
      .range([0, graficoWidth]);
  
    const y = d3.scaleLinear()
      .domain(d3.extent(data, d => +d.TemperatureChange))
      .nice()
      .range([graficoHeight, 0]);
  
    // Ejes
    const ejeX = d3.axisBottom(x).tickFormat(d3.format("d"));
    const ejeY = d3.axisLeft(y).ticks(6);
  
    // Rejillas eje Y
    g.append("g")
      .attr("class", "grid")
      .call(d3.axisLeft(y)
        .ticks(6)
        .tickSize(-graficoWidth)
        .tickFormat("")
      )
      .attr("stroke-opacity", 0.1);
  
    // Eje X
    g.append("g")
      .attr("transform", `translate(0,${graficoHeight})`)
      .attr("class", "eje-x")
      .call(ejeX)
      .selectAll("text")
      .attr("transform", "rotate(-45)")
      .style("text-anchor", "end");
  
    // Eje Y
    g.append("g")
      .attr("class", "eje-y")
      .call(ejeY)
      .append("text")
      .attr("fill", "black")
      .attr("transform", "rotate(-90)")
      .attr("y", -50)
      .attr("x", -graficoHeight / 2)
      .attr("dy", "1em")
      .attr("text-anchor", "middle")
      .text("Cambio Temperatura (°C)");
  
    // Mejorar apariencia ejes
    svg.selectAll(".domain").attr("stroke-width", 1.5).attr("stroke", "#222");
  
    // Línea generadora
    const linea = d3.line()
      .x(d => x(+d.Year))
      .y(d => y(+d.TemperatureChange))
      .curve(d3.curveMonotoneX);
  
    const colores = ["#1f77b4", "#ff7f0e", "#2ca02c"];
  
    // Tooltip
    const tooltip = d3.select("body").append("div")
      .attr("class", "tooltip")
      .style("position", "absolute")
      .style("background", "#222")
      .style("color", "#fff")
      .style("padding", "6px")
      .style("border-radius", "4px")
      .style("opacity", 0);
  
    function actualizarGrafico() {
      const seleccionados = [
        sel1.property("value"),
        sel2.property("value"),
        sel3.property("value"),
      ].filter(d => d !== null && d !== undefined);
  
      const datosFiltrados = seleccionados.map(pais => ({
        pais,
        valores: data.filter(d => d.Country === pais)
          .sort((a, b) => +a.Year - +b.Year)
      }));
  
      // Ajustar dominio Y según los datos seleccionados para mejor escalado dinámico
      const valoresTodos = datosFiltrados.flatMap(d => d.valores.map(v => +v.TemperatureChange));
      const yMin = d3.min(valoresTodos);
      const yMax = d3.max(valoresTodos);
      y.domain([yMin - 0.2, yMax + 0.2]);
      g.select(".eje-y").transition().duration(500).call(ejeY);
      g.select(".grid").transition().duration(500)
        .call(d3.axisLeft(y).ticks(6).tickSize(-graficoWidth).tickFormat(""));
  
      const lineas = g.selectAll(".linea-pais")
        .data(datosFiltrados, d => d.pais);
  
      lineas.join(
        enter => enter.append("path")
          .attr("class", "linea-pais")
          .attr("fill", "none")
          .attr("stroke-width", 2)
          .attr("stroke", (d, i) => colores[i])
          .attr("opacity", 0.7)
          .attr("d", d => linea(d.valores))
          .on("mouseover", function(event, d) {
            d3.select(this).attr("stroke-width", 4).attr("opacity", 1);
            tooltip.style("opacity", 0.9)
              .html(`<strong>${d.pais}</strong>`)
              .style("left", (event.pageX + 10) + "px")
              .style("top", (event.pageY - 28) + "px");
          })
          .on("mousemove", function(event) {
            tooltip.style("left", (event.pageX + 10) + "px")
              .style("top", (event.pageY - 28) + "px");
          })
          .on("mouseout", function() {
            d3.select(this).attr("stroke-width", 2).attr("opacity", 0.7);
            tooltip.style("opacity", 0);
          }),
        update => update
          .transition()
          .duration(500)
          .attr("d", d => linea(d.valores)),
        exit => exit.remove()
      );
  
      const etiquetas = g.selectAll(".etiqueta-pais")
        .data(datosFiltrados, d => d.pais);
  
      etiquetas.join(
        enter => enter.append("text")
          .attr("class", "etiqueta-pais")
          .attr("font-size", 12)
          .attr("fill", (d, i) => colores[i])
          .attr("dy", "0.35em")
          .attr("x", graficoWidth + 5)
          .attr("y", d => y(d.valores[d.valores.length - 1].TemperatureChange))
          .text(d => d.pais),
        update => update
          .transition()
          .duration(500)
          .attr("y", d => y(d.valores[d.valores.length - 1].TemperatureChange))
          .text(d => d.pais),
        exit => exit.remove()
      );
    }
  
    // Inicializar
    sel1.property("value", paises[0]);
    sel2.property("value", paises[1]);
    sel3.property("value", paises[2]);
    actualizarGrafico();
  
    [sel1, sel2, sel3].forEach(select => {
      select.on("change", actualizarGrafico);
    });
  });
  




  //paises mas afectados ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
  function renderRankingChart() {
    const margin = { top: 20, right: 40, bottom: 60, left: 180 };
    const width = 900 - margin.left - margin.right;
    const height = 500 - margin.top - margin.bottom;

    const container = d3.select("#grafico-ranking");

    const chartContainer = container
        .append("div")
        .attr("class", "chart-container")
        .style("position", "relative");

    const select = chartContainer
        .append("select")
        .attr("id", "year-selector")
        .style("padding", "8px 16px")
        .style("font-size", "16px")
        .style("border-radius", "6px")
        .style("border", "1px solid #444")
        .style("margin-bottom", "10px")
        .style("background-color", "#2c2c2c")
        .style("color", "#fff");

    const svg = chartContainer
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .style("display", "block")
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const color = d3.scaleSequential(d3.interpolateTurbo).domain([0, 2]);

    d3.csv("datos/temperature_by_country_avg.csv", d3.autoType).then(data => {
        const years = [...new Set(data.map(d => d.Year))].sort((a, b) => a - b);
        years.forEach(year => {
            select.append("option").attr("value", year).text(year);
        });

        const updateChart = (year) => {
            const filtered = data.filter(d => d.Year === +year);
            const top10 = filtered
                .sort((a, b) => d3.descending(a.TemperatureChange, b.TemperatureChange))
                .slice(0, 10);

            svg.selectAll("*").remove();

            const y = d3.scaleBand()
                .domain(top10.map(d => d.Country))
                .range([0, height])
                .padding(0.35);

            const x = d3.scaleLinear()
                .domain([0, d3.max(top10, d => d.TemperatureChange)])
                .range([0, width]);

            svg.append("g")
                .call(d3.axisLeft(y).tickSize(0))
                .selectAll("text")
                .style("fill", "#fff")
                .style("font-size", "15px");

            svg.append("g")
                .attr("transform", `translate(0, ${height})`)
                .call(d3.axisBottom(x).ticks(5).tickFormat(d => `${d} °C`))
                .selectAll("text")
                .style("fill", "#fff");

            // BARRAS con ANIMACIÓN
            svg.selectAll(".bar")
                .data(top10)
                .enter()
                .append("rect")
                .attr("class", "bar")
                .attr("y", d => y(d.Country))
                .attr("height", y.bandwidth())
                .attr("x", 0)
                .attr("rx", 8)
                .attr("width", 0) // <--- INICIO en 0
                .attr("fill", d => color(d.TemperatureChange))
                .transition() // <--- INICIA TRANSICIÓN
                .duration(800)
                .attr("width", d => x(d.TemperatureChange));

            // ETIQUETAS
            svg.selectAll(".label")
                .data(top10)
                .enter()
                .append("text")
                .attr("x", 0)
                .attr("y", d => y(d.Country) + y.bandwidth() / 2 + 5)
                .style("fill", "#fff")
                .style("font-size", "12px")
                .text(d => `${d.TemperatureChange.toFixed(2)} °C`)
                .transition()
                .duration(800)
                .attr("x", d => x(d.TemperatureChange) + 8);
        };

        const initialYear = years[years.length - 1];
        select.property("value", initialYear);
        updateChart(initialYear);

        select.on("change", function () {
            const selectedYear = this.value;
            updateChart(selectedYear);
        });
    });
}

renderRankingChart();




//temperatura por continente +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

function renderContinentesChart() {
    // Limpia el contenedor en caso de re-render
    d3.select("#grafico-lineas").selectAll("*").remove();
    d3.select("#filtro-lineas").selectAll("*").remove();
    d3.select("#leyenda-lineas").remove();
  
    const margin = { top: 40, right: 80, bottom: 50, left: 70 };
    const width = 900 - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;
  
    // Contenedor SVG
    const svg = d3.select("#grafico-lineas")
      .append("svg")
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom)
      .style("background", "transparent")
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);
  
    // Escalas
    const x = d3.scaleLinear()
      .domain([1961, 2019])
      .range([0, width]);
  
    // Para y, dominio dinámico según todos los valores
    const y = d3.scaleLinear()
      .range([height, 0]);
  
    // Ejes
    const xAxis = d3.axisBottom(x).tickFormat(d3.format("d")).ticks(10);
    const yAxis = d3.axisLeft(y).ticks(6);
  
    svg.append("g")
      .attr("class", "eje-x")
      .attr("transform", `translate(0,${height})`)
      .call(xAxis)
      .selectAll("text")
      .style("fill", "#fff");
  
    svg.append("g")
      .attr("class", "eje-y")
      .call(yAxis)
      .selectAll("text")
      .style("fill", "#fff");

      // Rejillas eje Y (líneas horizontales)
      svg.append("g")			
      .attr("class", "grid")
      .call(d3.axisLeft(y)
      .ticks(6)
      .tickSize(-width)
      .tickFormat("")
    )
    .selectAll("line")
    .attr("stroke", "#444")
    .attr("stroke-dasharray", "3,3");
    // Rejillas eje X (líneas verticales)
    svg.append("g")			
    .attr("class", "grid")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x)
    .ticks(10)
    .tickSize(-height)
    .tickFormat(""))
    .selectAll("line")
    .attr("stroke", "#444")
    .attr("stroke-dasharray", "3,3");

  
    svg.append("text")
      .attr("class", "label-y")
      .attr("transform", "rotate(-90)")
      .attr("y", -50)
      .attr("x", -height / 2)
      .attr("dy", "1em")
      .attr("text-anchor", "middle")
      .style("fill", "#fff")
      .text("Cambio Promedio Temperatura (°C)");
  
    // Leyenda contenedor
    const leyendaCont = d3.select("#grafico-lineas").append("div")
      .attr("id", "leyenda-lineas")
      .style("display", "flex")
      .style("flex-wrap", "wrap")
      .style("gap", "15px")
      .style("margin", "10px 0")
      .style("justify-content", "center")
      .style("color", "#fff");
  
    // Color para cada continente
    const color = d3.scaleOrdinal()
      .domain(["Africa", "Asia", "Europe", "North America", "Oceania", "South America", "Unknown"])
      .range(["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd", "#8c564b", "#7f7f7f"]);
  
    // Selector de año (dropdown)
    const select = d3.select("#filtro-lineas")
      .append("select")
      .attr("id", "year-selector")
      .style("padding", "6px 10px")
      .style("font-size", "16px")
      .style("background-color", "#222")
      .style("color", "#fff")
      .style("border", "none")
      .style("border-radius", "4px")
      .style("margin-bottom", "10px");
  
    // Carga datos y renderiza gráfico
    d3.csv("datos/environment_temperature_by_region.csv", d3.autoType).then(data => {
      // Extraer años disponibles y continentes
      const years = Array.from(new Set(data.map(d => d.Year))).sort((a,b) => a - b);
      const continentes = Array.from(new Set(data.map(d => d.Continent))).sort();
  
      // Poblar selector de años
      select.selectAll("option")
        .data(years)
        .join("option")
        .attr("value", d => d)
        .text(d => d);
  
      // Crear leyenda con interacción
      continentes.forEach(cont => {
        const item = leyendaCont.append("div")
          .attr("class", "leyenda-item")
          .style("cursor", "pointer")
          .style("display", "flex")
          .style("align-items", "center")
          .style("gap", "6px")
          .style("font-size", "14px")
          .on("mouseover", () => resaltarLinea(cont))
          .on("mouseout", () => quitarResaltar());
  
        item.append("div")
          .style("width", "18px")
          .style("height", "18px")
          .style("background-color", color(cont))
          .style("border-radius", "4px");
  
        item.append("span").text(cont);
      });
  
      // Leyenda explicación para Unknown
      leyendaCont.append("div")
        .style("font-size", "12px")
        .style("color", "#aaa")
        .style("margin-left", "15px")
        .style("font-style", "italic")
        .text("‘Unknown’ incluye regiones sin datos o categorías no asignadas.");
  
      // Función para actualizar gráfico por año
      function actualizar(year) {
        const dataFiltrada = data.filter(d => d.Year <= year);
        
        // Ajustar dominio Y según datos filtrados
        const yMin = d3.min(dataFiltrada, d => d.Value);
        const yMax = d3.max(dataFiltrada, d => d.Value);
        y.domain([yMin - 0.1, yMax + 0.1]);
  
        svg.select(".eje-y")
          .transition().duration(500)
          .call(yAxis)
          .selectAll("text")
          .style("fill", "#fff");
  
        // Agrupar datos por continente
        const grupos = d3.groups(dataFiltrada, d => d.Continent);
  
        // Línea generadora
        const line = d3.line()
          .x(d => x(d.Year))
          .y(d => y(d.Value))
          .curve(d3.curveMonotoneX);
  
        // Unión de líneas
        const paths = svg.selectAll(".linea-continent")
          .data(grupos, d => d[0]);
  
        // Enter + update
        paths.join(
          enter => enter.append("path")
            .attr("class", "linea-continent")
            .attr("fill", "none")
            .attr("stroke", d => color(d[0]))
            .attr("stroke-width", 2.5)
            .attr("d", d => line(d[1]))
            .style("opacity", 0.8)
            .on("mouseover", (event, d) => resaltarLinea(d[0]))
            .on("mouseout", quitarResaltar),
          update => update
            .transition().duration(600)
            .attr("d", d => line(d[1]))
            .style("opacity", 0.8),
          exit => exit.remove()
        );
      }
  
      // Funciones para resaltar y quitar resaltado
      function resaltarLinea(cont) {
        svg.selectAll(".linea-continent")
          .transition()
          .duration(300)
          .style("opacity", d => d[0] === cont ? 1 : 0.1)
          .attr("stroke-width", d => d[0] === cont ? 4 : 2.5);
      }
      function quitarResaltar() {
        svg.selectAll(".linea-continent")
          .transition()
          .duration(300)
          .style("opacity", 0.8)
          .attr("stroke-width", 2.5);
      }
  
      // Guardar funciones para accesibilidad externa
      window.resaltarLinea = resaltarLinea;
      window.quitarResaltar = quitarResaltar;
  
      // Inicializar con último año
      const ultimoAnio = years[years.length - 1];
      select.property("value", ultimoAnio);
      actualizar(ultimoAnio);
  
      // Evento cambio selector
      select.on("change", function () {
        actualizar(+this.value);
      });
    });
  }
  
  // Llama la función correcta para renderizar
  renderContinentesChart();
  

