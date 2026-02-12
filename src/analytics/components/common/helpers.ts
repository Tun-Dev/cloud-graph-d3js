/* eslint-disable @typescript-eslint/no-explicit-any */
import { Datum } from '../AnalyticsChart/AnaylyticsChart';

export function wrapText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  chunkSize: number
) {
  // Split the text into chunks of specified size
  const words = text.match(new RegExp(`.{1,${chunkSize}}`, 'g'))!;
  let line = '';

  for (let n = 0; n < words.length; n++) {
    const testLine = `${line}${words[n]} `;
    const metrics = context.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      context.fillText(line, x, y);
      line = `${words[n]} `;
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  context.fillText(line, x, y);
}

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = url;
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
  });
}

export function getRandomElement(array: any[]) {
  const randomIndex = Math.floor(Math.random() * array.length);
  return array[randomIndex];
}

export function generateRandomNumber(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

interface TextStyle {
  fontSize: number;
  fontWeight: string;
  fontFamily: string;
  text: string;
  color?: string;
}

export function drawTextWithMultipleStyles(
  context: CanvasRenderingContext2D,
  text1: TextStyle,
  text2: TextStyle,
  centerX: number,
  y: number,
  padding: number,
  volumeBottomMargin: boolean = false,
  singleDigitMargin: number = 2,
  type?: string
) {
  // Set font for the first part
  const checkDigit = Number(text1.text) < 10;
  context.font = `${text1.fontWeight} ${text1.fontSize}px ${text1.fontFamily}`;
  const text1Width =
    context.measureText(text1.text).width + (checkDigit ? padding / singleDigitMargin : 0);

  // Set font for the second part
  context.font = `${text2.fontWeight} ${text2.fontSize}px ${text2.fontFamily}`;
  const text2Width = context.measureText(text2.text).width;

  // Calculate total width and starting x position to center the text
  const totalWidth =
    type === 'EBS' ? text1Width + text2Width + padding : text1Width / 2 + text2Width / 2 + padding;
  let currentX = centerX - totalWidth / 2;

  // Draw the first text part
  context.font = `${text1.fontWeight} ${text1.fontSize}px ${text1.fontFamily}`;
  context.fillStyle = text1.color || '#000000'; // Default to black if no color is specified
  context.fillText(text1.text, currentX, y);

  // Update the x position for the second text part
  currentX += text1Width + padding;

  // Draw the second text part
  context.font = `${text2.fontWeight} ${text2.fontSize}px ${text2.fontFamily}`;
  context.fillStyle = text2.color || '#000000'; // Default to black if no color is specified
  context.fillText(text2.text, currentX, y + (volumeBottomMargin ? padding * 0.1 : 0));
}

export function setShadow(
  context: CanvasRenderingContext2D,
  color: string,
  blur: number,
  offsetX: number,
  offsetY: number
) {
  context.shadowColor = color;
  context.shadowBlur = blur;
  context.shadowOffsetX = offsetX;
  context.shadowOffsetY = offsetY;
}

export function resetShadow(context: CanvasRenderingContext2D) {
  setShadow(context, 'rgba(0, 0, 0, 0)', 0, 0, 0);
}

export function drawCircle(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fillStyle: string,
  opacity: number = 1,
  lineWidth: number = 0,
  strokeStyle: string = 'rgba(0, 0, 0, 0)'
) {
  context.fillStyle = fillStyle;
  context.globalAlpha = opacity;
  context.beginPath();
  context.arc(x, y, r, 0, 2 * Math.PI, true);
  context.fill();
  context.lineWidth = lineWidth;
  context.strokeStyle = strokeStyle;
  context.stroke();
  context.closePath();
}

export function calculatePercentage(value: number, total: number) {
  return Math.round((value / total) * 100);
}

export function findNodeById({ data, searchId }: { data: Datum; searchId: string }) {
  let result: Datum | undefined;
  let type: string = '';
  console.log(searchId);

  function traverse(node: Datum, level = 0) {
    // console.log(node);
    if (node.id === searchId && node.children) {
      if (level === 1) {
        result = node;
        type = 'parent';
      } else if (level > 1) {
        result = node;
        type = 'child';
      }
      return;
    }
    if (node.id === searchId && !node.children) {
      result = node;
      type = 'child';
      return;
    }
    // Check EBS data
    if (node.ebsData && node.ebsData.length > 0) {
      for (const ebs of node.ebsData) {
        if (ebs.id === searchId) {
          result = ebs;
          type = 'ebs';
          return;
        }
      }
    }

    if (node.children && node.children.length > 0) {
      node.children.forEach((child: any) => traverse(child, level + 1));
    }
  }

  traverse(data);

  if (type === 'parent') {
    return {
      message: 'parent',
      result: result,
    };
  } else if (type === 'child') {
    return {
      message: 'child',
      result: result,
    };
  } else if (type === 'ebs') {
    return {
      message: 'ebs',
      result: result,
    };
  } else {
    return {
      message: 'ID not found.',
    };
  }
}

export function extractAllEbsData(data: any) {
  if (!data || !data.children || !Array.isArray(data.children)) return [];

  const allEbsData: any = [];

  data.children.forEach((child: any) => {
    // Check if each child has ebsData and it is an array
    if (child.ebsData && Array.isArray(child.ebsData)) {
      allEbsData.push(...child.ebsData);
    }
  });

  return allEbsData;
}

export function countInstancesAndVolumes(data: Datum) {
  let eksCount = 0;
  let ec2Count = 0;
  let totalEbsVolume = 0;

  function traverseNode(node: any) {
    if (node.type === 'EKS') {
      eksCount++;
    } else if (node.type === 'EC2') {
      ec2Count++;
    }

    // console.log(node);

    if (typeof node.ebsVolume === 'number') {
      totalEbsVolume += node.ebsVolume;
    }

    node.children?.forEach((child: any) => {
      if (typeof child.ebsVolume === 'number') {
        totalEbsVolume += child.ebsVolume;
      }
      traverseNode(child);
    });
  }

  traverseNode(data);

  return { eksCount, ec2Count, totalEbsVolume };
}
