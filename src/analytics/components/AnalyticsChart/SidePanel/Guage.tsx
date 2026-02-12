/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/Gauge.js
import { useRef, useEffect } from 'react';
import * as d3 from 'd3';

const Gauge = ({
  percentage,
  value,
  type,
  start,
  end,
}: {
  percentage: number;
  value: number;
  type: string;
  start: number;
  end: number;
}) => {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const width = 150;
    const height = 100;
    const outerRadius = height - 40;
    const innerRadius = outerRadius - 10;
    const startAngle = -Math.PI / 1.7;
    const endAngle = Math.PI / 1.7;

    const svg = d3.select(ref.current).attr('width', width).attr('height', height);

    svg.selectAll('*').remove(); // Clear previous content

    // Define linear gradient
    const defs = svg.append('defs');

    const gradient = defs
      .append('linearGradient')
      .attr('id', 'gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '100%');

    gradient.append('stop').attr('offset', '17.02%').attr('stop-color', '#2151F5');

    gradient.append('stop').attr('offset', '131.64%').attr('stop-color', '#FFFFFF');

    // Background arc
    const backgroundArc = d3
      .arc()
      .innerRadius(innerRadius)
      .outerRadius(outerRadius)
      .startAngle(startAngle)
      .endAngle(endAngle)
      .cornerRadius(5);

    svg
      .append('path')
      .attr('d', backgroundArc as any)
      .attr('fill', '#DCE5F3') // Color for the unfilled path
      .attr('transform', `translate(${width / 2}, ${height - 32})`);

    const arc = d3
      .arc()
      .innerRadius(innerRadius)
      .outerRadius(outerRadius)
      .startAngle(startAngle)
      .cornerRadius(5)
      .endAngle(startAngle + (endAngle - startAngle) * ((percentage ?? 50) / 100));

    svg
      .append('path')
      .attr('d', arc as any)
      .attr('fill', 'url(#gradient)')
      .attr('transform', `translate(${width / 2}, ${height - 32})`);

    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', height / 2 + 15)
      .attr('text-anchor', 'middle')
      .attr('font-size', '24px')
      .attr('fill', '#071031')
      .attr('font-weight', 'bold')
      .text(`${value ?? ''}`);

    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', height / 2 + 33)
      .attr('text-anchor', 'middle')
      .attr('font-size', '14px')
      .attr('fill', '#5C6380')
      .attr('font-weight', 'normal')
      .text(`${type ?? ''}`);

    svg
      .append('text')
      .attr('x', width / 2 - 50)
      .attr('y', height - 3)
      .attr('text-anchor', 'middle')
      .attr('font-size', '14px')
      .attr('fill', '#5C6380')
      .attr('font-weight', 'normal')
      .text(`${start ?? ''}`);

    svg
      .append('text')
      .attr('x', width / 2 + 50)
      .attr('y', height - 3)
      .attr('text-anchor', 'middle')
      .attr('font-size', '14px')
      .attr('fill', '#5C6380')
      .attr('font-weight', 'normal')
      .text(`${end ?? ''}`);
  }, [percentage, value, type, start, end]);

  return <svg ref={ref}></svg>;
};

export default Gauge;
