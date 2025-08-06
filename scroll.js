const scroller = scrollama();

scroller
  .setup({
    step: ".step",
    offset: 0.5,
    debug: false
  })
  .onStepEnter(response => {
    const paso = response.element.getAttribute("data-step");

    if (paso === "1") {
      d3.select("path").transition().duration(1000).attr("stroke", "#00ffff"); // cian
    }
    if (paso === "2") {
      d3.select("path").transition().duration(1000).attr("stroke", "#ffa500"); // naranja
    }
    if (paso === "3") {
      d3.select("path").transition().duration(1000).attr("stroke", "#ff0000"); // rojo
    }
  });
