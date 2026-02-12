/* eslint-disable @typescript-eslint/no-explicit-any */
import * as d3 from "d3";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import tw from "twin.macro";
import { uniqueId } from "lodash";

import Button from "~/shared/components/Buttons";
import ZoomInIcon from "~/shared/assets/icons/zoomin.svg";
import ZoomOutIcon from "~/shared/assets/icons/zoomout.svg";
import EC2Icon from "~/shared/assets/icons/ec2.png";
import EKSIcon from "~/shared/assets/icons/eks.png";
import EBSIcon from "~/shared/assets/icons/ebs.png";

import {
  getRandomElement,
  generateRandomNumber,
  loadImage,
  drawTextWithMultipleStyles,
  calculatePercentage,
  setShadow,
  resetShadow,
  drawCircle,
} from "../common/helpers";

import SidePanel from "./SidePanel/SidePanel";

interface EbsData {
  id?: string;
  name?: string;
  usedVolume?: number;
  totalVolume?: number;
  percentage?: number;
}

export interface Datum {
  id?: string;
  data?: any;
  name?: string;
  groupType?: string;
  value?: number;
  type?: string;
  ebsVolume?: number;
  ebsData?: EbsData[];
  utilized?: number;
  totalVolume?: number;
  usedVolume?: number;
  percentage?: number;
  children?: Datum[];
}

const MIN_ZOOM_LEVEL = 1;

const DRILL_RADIUS = 120;
const MAX_NODE_RADIUS = 80; // Desired maximum radius of a child node

const sizes = [20];
const names = ["EC2", "EKS"];

export default function CirclePackingChart() {
  const [data, setData] = useState<Datum>({
    name: "root",
    children: [],
  });
  const [items, setItems] = useState(0);
  const [groups, setGroups] = useState(0);
  const [singleData, setSingleData] = useState(0);
  const itemsRef = useRef<HTMLInputElement>(null);
  const groupsRef = useRef<HTMLInputElement>(null);
  const singleRef = useRef<HTMLInputElement>(null);
  const clickedNodeParentRef = useRef<d3.HierarchyCircularNode<Datum> | null>(
    null,
  );
  const clickedChildNodeRef = useRef<d3.HierarchyCircularNode<Datum> | null>(
    null,
  );
  const clickedEBSNodeRef = useRef<d3.HierarchyCircularNode<EbsData> | null>(
    null,
  );
  const zoomRef = useRef<any>(d3.zoomIdentity); // to store the current zoom state

  const [getID, setGetID] = useState<string>("");

  useEffect(() => {
    const chartElement = document.getElementById("chart");
    const detailsElement = document.getElementById("details");
    if (!chartElement || !detailsElement) {
      return;
    }

    const loadIconsAndDraw = async () => {
      try {
        const [iconEC2, iconEKS, iconEBS] = await Promise.all([
          loadImage(EC2Icon),
          loadImage(EKSIcon),
          loadImage(EBSIcon),
        ]);

        // Remove any existing canvas to avoid duplicates
        d3.select(chartElement).selectAll("canvas").remove();
        d3.select(detailsElement).selectAll("canvas").remove();
        const width = chartElement.offsetWidth;
        const height = chartElement.offsetHeight;

        const detailsWidth = detailsElement.offsetWidth - 380;
        const detailsHeight = detailsElement.offsetHeight;

        const pack = (data: Datum) =>
          d3
            .pack<Datum>()
            .size([width, height])
            .padding(16)(d3.hierarchy(data).sum((d: any) => d.value ?? 0))
            .sort((a: any, b: any) => (b.value ?? 0) - (a.value ?? 0));

        const root = pack(data);

        const getID = (data: any) => {
          setGetID(data);
        };

        createCircularPacking(
          root,
          width,
          height,
          { EC2: iconEC2, EKS: iconEKS, EBS: iconEBS },
          clickedNodeParentRef.current, // Pass the current value of the ref
          clickedChildNodeRef.current,
          clickedEBSNodeRef.current,
          zoomRef,
          getID,
          detailsWidth,
          detailsHeight,
        );
      } catch (error) {
        console.error("Error loading images:", error);
      }
    };
    loadIconsAndDraw();
  }, [data]);

  const addData = (newGroups: any[]) => {
    setData((prevData) => {
      if (!prevData?.children) {
        return { ...prevData, children: newGroups };
      }
      return { ...prevData, children: [...prevData.children, ...newGroups] };
    });
  };

  const onClickSingle = () => {
    const newGroups: any[] = Array(singleData)
      .fill(null)
      .map(() => {
        const totalVolume = getRandomElement(sizes);
        const usedVolume = generateRandomNumber(1, totalVolume);
        const ebsVolume = generateRandomNumber(1, 12);
        return {
          id: uniqueId("node_child_"),
          name: "datafy-amd64-builder",
          value: totalVolume,
          type: getRandomElement(names),
          ebsVolume: ebsVolume,
          ebsData: Array(ebsVolume)
            .fill(null)
            .map(() => {
              const totalVolume = 100;
              const usedVolume = generateRandomNumber(1, totalVolume);
              const percentage = calculatePercentage(usedVolume, totalVolume);
              return {
                id: uniqueId("ebs_volume_"),
                name: "vol-6252gsjsyst.",
                usedVolume: usedVolume,
                totalVolume: totalVolume,
                percentage: percentage,
              };
            }),
          utilized: calculatePercentage(usedVolume, totalVolume),
          totalVolume: totalVolume,
          usedVolume: usedVolume,
        };
      });
    addData(newGroups);
    setSingleData(0);
    if (singleRef.current) {
      singleRef.current.value = "";
    }
  };

  const onClickGroup = () => {
    const newGroups: any[] = Array(groups)
      .fill(null)
      .map(() => {
        const type = getRandomElement(names);
        return {
          id: uniqueId("node_parent_"),
          name: "datafy-api-gateway",
          groupType: type,
          children: Array(items)
            .fill(null)
            .map(() => {
              const totalVolume = getRandomElement(sizes);
              const usedVolume = generateRandomNumber(1, totalVolume);
              const ebsVolume = generateRandomNumber(1, 12);
              return {
                id: uniqueId("node_child_"),
                name: "datafy-amd64-builder",
                value: totalVolume,
                type: type,
                ebsVolume: ebsVolume,
                ebsData: Array(ebsVolume)
                  .fill(null)
                  .map(() => {
                    const totalVolume = 100;
                    const usedVolume = generateRandomNumber(1, totalVolume);
                    const percentage = calculatePercentage(
                      usedVolume,
                      totalVolume,
                    );
                    return {
                      id: uniqueId("ebs_volume_"),
                      name: "vol-6252gsjsyst.",
                      usedVolume: usedVolume,
                      totalVolume: totalVolume,
                      percentage: percentage,
                    };
                  }),
                utilized: calculatePercentage(usedVolume, totalVolume),
                totalVolume: totalVolume,
                usedVolume: usedVolume,
              };
            }),
        };
      });
    addData(newGroups);
    setGroups(0);
    setItems(0);
    if (groupsRef.current) {
      groupsRef.current.value = "";
    }
    if (itemsRef.current) {
      itemsRef.current.value = "";
    }
  };

  const onReset = () => {
    setGroups(0);
    setItems(0);
    setSingleData(0);
    setData({
      name: "root",
      children: [],
    });
    if (itemsRef.current) {
      (itemsRef.current as HTMLInputElement).value = "";
    }
  };

  return (
    <div className="w-full flex h-[calc(100vh-0px)] relative bg-background overflow-hidden">
      <div className=" flex relative flex-1">
        <Button
          onClick={() => {
            backToCanvas();
            setGetID("");
          }}
          id="backBtn"
          className="hidden absolute top-[-55px] left-[30px] z-30 h-fit"
        >
          Back
        </Button>
        <div
          id="chart"
          className="absolute top-0 left-0 z-10 w-full h-full flex-1"
        ></div>
        <div
          id="details"
          className="absolute top-0 left-0 z-[1] w-full h-full flex-1 bg-background"
        ></div>
      </div>
      <SidePanel data={data} nodeID={getID} />

      <ToolbarWrapper>
        <ToolbarBtnWrapper>
          <ToolbarBtn id="increaseBtn" Icon={ZoomInIcon} colorMode="stroke" />
          <ToolbarBtn id="decreaseBtn" Icon={ZoomOutIcon} colorMode="stroke" />
        </ToolbarBtnWrapper>
      </ToolbarWrapper>

      <div
        className="absolute right-[20px] bottom-[20px] flex  gap-[20px] z-50 items-end"
        id="inputGroup"
      >
        <div className="flex gap-[10px] items-end">
          <div className="flex flex-col gap-1">
            <label htmlFor="single">Number of single data:</label>
            <input
              id="single"
              type="text"
              onChange={(e) => setSingleData(Number(e.target.value))}
              ref={singleRef}
              className="border border-primary-500"
            />
          </div>
          <Button className="h-fit" id="single" onClick={onClickSingle}>
            Add single data
          </Button>
        </div>
        <div className="flex gap-[10px] items-end">
          <div className="flex flex-col gap-1">
            <label htmlFor="groups">Number of groups:</label>
            <input
              id="groups"
              type="text"
              onChange={(e) => setGroups(Number(e.target.value))}
              ref={groupsRef}
              className="border border-primary-500"
            />
            <label htmlFor="items">Number of items:</label>
            <input
              id="items"
              type="text"
              onChange={(e) => setItems(Number(e.target.value))}
              ref={itemsRef}
              className="border border-primary-500"
            />
          </div>
          <Button className="h-fit" onClick={onClickGroup}>
            Add Group Data
          </Button>
        </div>
        <Button onClick={onReset}>Reset All Data</Button>
      </div>
    </div>
  );
}

function createCircularPacking(
  root: d3.HierarchyCircularNode<Datum>,
  width: number,
  height: number,
  icons: {
    EC2: HTMLImageElement;
    EKS: HTMLImageElement;
    EBS: HTMLImageElement;
  },
  clickedNodeParentRef: d3.HierarchyCircularNode<Datum> | null,
  clickedChildNodeRef: d3.HierarchyCircularNode<Datum> | null,
  clickedEBSNodeRef: d3.HierarchyCircularNode<EbsData> | null,
  zoomRef: any, // pass the current zoom state
  getID: (data: any) => void,
  detailsWidth: number,
  detailsHeight: number,
) {
  const canvas = d3
    .select("#chart")
    .append("canvas")
    .attr("id", "canvas")
    .attr("width", width)
    .attr("height", height);

  const drillDown = d3
    .select("#details")
    .append("canvas")
    .attr("id", "test")
    .attr("width", detailsWidth)
    .attr("height", detailsHeight);

  const context = canvas.node()?.getContext("2d");
  const drillDownContext = drillDown.node()?.getContext("2d");

  const childrenNodes = root.descendants().filter((d: any) => !d.children);
  const parentNodes = root.descendants().filter((d: any) => d.children);

  const MAX_ZOOM_LEVEL = calculateMaxZoomLevel(childrenNodes, width, height);
  const zoomThreshold = calculateDynamicThreshold(
    MIN_ZOOM_LEVEL,
    MAX_ZOOM_LEVEL,
  );
  console.log("threshold", zoomThreshold);

  function draw(
    transform: any,
    hoveredNodeChild: d3.HierarchyCircularNode<Datum> | null = null,
    hoveredNodeParent: d3.HierarchyCircularNode<Datum> | null = null,
  ) {
    context?.save();
    context?.clearRect(0, 0, width, height);
    createParentNodes(
      transform,
      parentNodes,
      context,
      hoveredNodeParent,
      clickedNodeParentRef,
    );
    createChildrenNodes(
      transform,
      childrenNodes,
      context,
      hoveredNodeChild,
      icons,
      zoomThreshold,
    );
    context?.restore();
  }

  const drillDownTransform = d3.zoomIdentity
    .translate(detailsWidth / 2, detailsHeight / 2)
    .scale(1);

  function drawDrillDown(
    clickedChildNode: d3.HierarchyCircularNode<Datum> | null = null,
    hoveredNodeChild: d3.HierarchyCircularNode<Datum> | null = null,
    hoveredEBSNode: d3.HierarchyCircularNode<EbsData> | null = null,
    clickedEBSNode: d3.HierarchyCircularNode<EbsData> | null = null,
  ) {
    // .translate(-clickedChildNode.x, -clickedChildNode.y);
    drillDownContext?.save();
    drillDownContext?.clearRect(0, 0, detailsWidth, detailsHeight);
    createDrillDownNodes(
      clickedChildNode,
      drillDownContext,
      drillDownTransform,
      icons,
      hoveredNodeChild,
      hoveredEBSNode,
      clickedEBSNode,
    );
    drillDownContext?.restore();
  }

  // Zoom/Drag handler
  const zoom_function = d3
    .zoom()
    .scaleExtent([MIN_ZOOM_LEVEL, MAX_ZOOM_LEVEL])
    .translateExtent([
      [0, 0], // Minimum translation (top-left corner)
      [width, height], // Maximum translation (bottom-right corner)
    ])
    .on("zoom", (e: any) => {
      const transform = e.transform;
      zoomRef.current = transform; // update the zoom state/
      context?.save();
      requestAnimationFrame(() => draw(zoomRef.current, null, null));
      context?.restore();
    });

  d3.select("#increaseBtn").on("click", () => {
    canvas.transition().call(zoom_function.scaleBy as any, 1.2);
  });
  d3.select("#decreaseBtn").on("click", () => {
    canvas.transition().call(zoom_function.scaleBy as any, 0.7);
  });

  canvas.call(zoom_function as any).on("wheel.zoom");

  // MOUSEMOVE EVENT

  canvas.on("mousemove", (event: any) => {
    if (clickedChildNodeRef) {
      return;
    }
    const [mouseX, mouseY] = d3.pointer(event);
    const transform = d3.zoomTransform(canvas.node() as any);
    let hoveredNodeChild: d3.HierarchyCircularNode<Datum> | null = null;
    let hoveredNodeParent: d3.HierarchyCircularNode<Datum> | null = null;
    const hoveredEBSNode: d3.HierarchyCircularNode<EbsData> | null = null;

    for (const node of childrenNodes) {
      const x = transform.applyX(node.x);
      const y = transform.applyY(node.y);
      const r = transform.k * node.r;
      const distance = Math.sqrt((mouseX - x) ** 2 + (mouseY - y) ** 2);

      if (distance < r) {
        hoveredNodeChild = node;
        break;
      }
    }

    for (const node of parentNodes.slice(1)) {
      const x = transform.applyX(node.x);
      const y = transform.applyY(node.y);
      const r = transform.k * node.r;
      const distance = Math.sqrt((mouseX - x) ** 2 + (mouseY - y) ** 2);

      if (distance < r) {
        hoveredNodeParent = node;
        break;
      }
    }

    draw(zoomRef.current, hoveredNodeChild, hoveredNodeParent);

    canvas.style(
      "cursor",
      hoveredNodeChild || hoveredNodeParent || hoveredEBSNode
        ? "pointer"
        : "default",
    );
  });

  drillDown.on("mousemove", (event: any) => {
    // console.log('works');
    const [mouseX, mouseY] = d3.pointer(event);
    let hoveredChildNode: d3.HierarchyCircularNode<Datum> | null = null;
    let hoveredEBSNode: d3.HierarchyCircularNode<EbsData> | null = null;
    const drillDownChildNodes = clickedChildNodeRef
      ? [clickedChildNodeRef]
      : [];
    const x = drillDownTransform.x;
    const y = drillDownTransform.y;
    let bigR: number;

    for (const node of drillDownChildNodes) {
      const r = drillDownTransform.k * DRILL_RADIUS;
      bigR = r;
      // console.log(node);
      // console.log(x, y, r);
      const distance = Math.sqrt((mouseX - x) ** 2 + (mouseY - y) ** 2);

      if (distance < r) {
        hoveredChildNode = node;
        // console.log('Hovered Child Node ID:', node.data.id);
        break;
      }

      const bigDistance = bigR * 2;
      const numberOfSmallNodes = node.data.ebsData?.length ?? 0;
      const angleStep = (2 * Math.PI) / numberOfSmallNodes;

      node.data.ebsData?.forEach((ebsNode: any, index: number) => {
        const angle = index * angleStep;
        const r = bigR * 0.5;
        const x = drillDownTransform.x + bigDistance * Math.cos(angle);
        const y = drillDownTransform.y + bigDistance * Math.sin(angle);
        const distance = Math.sqrt((mouseX - x) ** 2 + (mouseY - y) ** 2);

        if (distance < r) {
          hoveredEBSNode = ebsNode;
          // console.log('Hovered EBS Node ID:', ebsNode.id);
        }
      });
    }

    drawDrillDown(
      clickedChildNodeRef,
      hoveredChildNode,
      hoveredEBSNode,
      clickedEBSNodeRef,
    );

    drillDown.style(
      "cursor",
      hoveredChildNode || hoveredEBSNode ? "pointer" : "default",
    );
  });

  // CLICK EVENT
  canvas.on("click", (event: any) => {
    const [mouseX, mouseY] = d3.pointer(event);
    const transform = d3.zoomTransform(canvas.node() as any);
    let clickedNodeParent: d3.HierarchyCircularNode<Datum> | null = null;
    let clickedChildNode: d3.HierarchyCircularNode<Datum> | null = null;

    zoomRef.current = transform; // update the zoom state

    for (const node of parentNodes.slice(1)) {
      const x = transform.applyX(node.x);
      const y = transform.applyY(node.y);
      const r = transform.k * node.r;
      const distance = Math.sqrt((mouseX - x) ** 2 + (mouseY - y) ** 2);

      if (distance < r) {
        clickedNodeParent = node;

        break;
      }
    }

    for (const node of childrenNodes) {
      // Allow clicking if the node has no parent or if it belongs to the selected parent
      const isChildOfSelectedParent =
        node.parent && node.parent.data.id === clickedNodeParentRef?.data.id;
      const hasNoParent = !node.parent;

      if (isChildOfSelectedParent || hasNoParent) {
        const x = transform.applyX(node.x);
        const y = transform.applyY(node.y);
        const r = transform.k * node.r;
        const distance = Math.sqrt((mouseX - x) ** 2 + (mouseY - y) ** 2);

        if (distance < r) {
          clickedChildNode = node;
          break;
        }
      }
    }

    if (clickedNodeParent) {
      clickedNodeParentRef = clickedNodeParent;
      getID(clickedNodeParent.data.id);
    } else {
      clickedNodeParentRef = null;
      getID("");
    }

    if (clickedChildNode) {
      clickedChildNodeRef = clickedChildNode;
      getID(clickedChildNode?.data.id);
      d3.select("#details").style("z-index", 20);
      d3.select("#backBtn").style("top", "30px");
      d3.select("#inputGroup").style("z-index", -100);
    } else {
      clickedChildNodeRef = null;
    }

    draw(zoomRef.current, null, null);
    drawDrillDown(clickedChildNodeRef, null, null, clickedEBSNodeRef);
  });

  // DRILLDOWN CLICK EVENT
  drillDown.on("click", (event: any) => {
    // console.log('works');
    const [mouseX, mouseY] = d3.pointer(event);
    let clickedEBSNode: d3.HierarchyCircularNode<EbsData> | null = null;
    const drillDownChildNodes = clickedChildNodeRef
      ? [clickedChildNodeRef]
      : [];
    const x = drillDownTransform.x;
    const y = drillDownTransform.y;
    let bigR: number;

    for (const node of drillDownChildNodes) {
      const r = drillDownTransform.k * DRILL_RADIUS;
      bigR = r;
      const distance = Math.sqrt((mouseX - x) ** 2 + (mouseY - y) ** 2);

      if (distance < r) {
        getID(node.data.id);
        break;
      }

      const bigDistance = bigR * 2;
      const numberOfSmallNodes = node.data.ebsData?.length ?? 0;
      const angleStep = (2 * Math.PI) / numberOfSmallNodes;

      node.data.ebsData?.forEach((ebsNode: any, index: number) => {
        const angle = index * angleStep;
        const r = bigR * 0.5;
        const x = drillDownTransform.x + bigDistance * Math.cos(angle);
        const y = drillDownTransform.y + bigDistance * Math.sin(angle);
        const distance = Math.sqrt((mouseX - x) ** 2 + (mouseY - y) ** 2);

        if (distance < r) {
          clickedEBSNode = ebsNode;
          getID(ebsNode.id);
        }
      });
    }

    if (clickedEBSNode) {
      clickedEBSNodeRef = clickedEBSNode;
    } else {
      clickedEBSNodeRef = null;
    }
    drawDrillDown(clickedChildNodeRef, null, null, clickedEBSNodeRef);
  });

  // init
  draw(zoomRef.current, null, null);
  drawDrillDown(clickedChildNodeRef, null, null, clickedEBSNodeRef);
}

function backToCanvas() {
  d3.select("#details").style("z-index", 1);
  d3.select("#backBtn").style("top", "-55px");
  d3.select("#inputGroup").style("z-index", 50);
  clearCanvasById("test");
}

function clearCanvasById(canvasId: string) {
  const canvas = d3.select(`#${canvasId}`).node() as HTMLCanvasElement;
  if (canvas && canvas.getContext) {
    const context = canvas.getContext("2d");
    context?.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function createChildrenNodes(
  transform: d3.ZoomTransform,
  nodes: d3.HierarchyCircularNode<Datum>[],
  context: CanvasRenderingContext2D | null | undefined,
  hoveredNodeChild: d3.HierarchyCircularNode<Datum> | null,
  icons: {
    EC2: HTMLImageElement;
    EKS: HTMLImageElement;
    EBS: HTMLImageElement;
  },
  zoomThreshold: number,
) {
  if (context) {
    nodes.forEach((node) => {
      const x = transform.applyX(node.x);
      const y = transform.applyY(node.y);
      const r = transform.k * node.r;

      const opacity = 1;

      // Set the shadow properties
      const shadowColor =
        hoveredNodeChild && node.data.id === hoveredNodeChild.data.id
          ? "rgba(0, 122, 255, 0.4)"
          : "rgba(0, 0, 0, 0.1)";
      setShadow(context, shadowColor, 26, 0, 0);

      // for children circles
      const fillStyle =
        transform.k > zoomThreshold
          ? "rgba(255, 255, 255, 1)"
          : "rgba(66, 84, 251, 0)";
      drawCircle(context, x, y, r, fillStyle, opacity);

      // Reset the shadow properties after drawing
      resetShadow(context);

      transform.k > zoomThreshold
        ? largeNodeTexts(context, x, y, r, node, transform, icons)
        : defaultTexts(context, x, y, r, node, transform, icons);

      transform.k > zoomThreshold
        ? createGradientArc(context, x, y, r, node)
        : null;
      createEBSVolumeTag(
        context,
        x,
        y,
        r,
        node,
        transform,
        opacity,
        zoomThreshold,
      );
    });
  }
}

function createDrillDownNodes(
  node: d3.HierarchyCircularNode<Datum> | null,
  context: CanvasRenderingContext2D | null | undefined,
  transform: d3.ZoomTransform,
  icons: {
    EC2: HTMLImageElement;
    EKS: HTMLImageElement;
    EBS: HTMLImageElement;
  },
  hoveredNodeChild: d3.HierarchyCircularNode<Datum> | null = null,
  hoveredEBSNode: d3.HierarchyCircularNode<EbsData> | null = null,
  clickedEBSNode: d3.HierarchyCircularNode<EbsData> | null = null,
) {
  // console.log(clickedEBSNode);
  if (node && context) {
    const x = transform.x;
    const y = transform.y;
    const r = transform.k * DRILL_RADIUS;
    drawConnectedNodes(
      node,
      context,
      transform,
      icons.EBS,
      hoveredEBSNode,
      clickedEBSNode,
      "drill",
    );
    const shadowColor =
      hoveredNodeChild && node.data.id === hoveredNodeChild.data.id
        ? "rgba(0, 122, 255, 0.4)"
        : "rgba(0, 0, 0, 0.1)";
    setShadow(context, shadowColor, 26, 0, 0);
    const fillStyle = "rgba(255, 255, 255, 1)";
    drawCircle(context, x, y, r, fillStyle, 1);
    resetShadow(context);
    largeNodeTexts(context, x, y, r, node, transform, icons, "drill");
    createGradientArc(context, x, y, r, node);
  }
}

function createParentNodes(
  transform: d3.ZoomTransform,
  nodes: d3.HierarchyCircularNode<Datum>[],
  context: CanvasRenderingContext2D | null | undefined,
  hoveredNodeParent: d3.HierarchyCircularNode<Datum> | null = null,
  clickedNodeParentRef: d3.HierarchyCircularNode<Datum> | null,
) {
  nodes.slice(1).forEach((node) => {
    const x = transform.applyX(node.x);
    const y = transform.applyY(node.y);
    const r = transform.k * node.r;

    const hoverCheck =
      hoveredNodeParent && node.data.id === hoveredNodeParent?.data.id;
    const clickCheck =
      clickedNodeParentRef && node.data.id === clickedNodeParentRef.data.id;

    const topMargin = 7 * transform.k;
    if (context) {
      const shadowColor = clickCheck
        ? "rgba(0, 122, 255, 0.4)"
        : hoverCheck
          ? "rgba(0, 122, 255, 0.2)"
          : "rgba(0, 0, 0, 0.0)";
      setShadow(context, shadowColor, 38, 0, 0);

      const fillStyle =
        hoverCheck || clickCheck
          ? "rgba(255, 255, 255, 1)"
          : "rgba(240, 244, 255, 1)";
      drawCircle(context, x, y, r, fillStyle);

      // Reset the shadow properties after drawing
      resetShadow(context);

      // for box
      const fontSize = r * 0.06;
      context.font = `${fontSize}px Inter`;
      const textWidth = context.measureText(node.data?.name ?? "").width;
      const boxWidth = textWidth + fontSize * 1; // Add padding
      const boxHeight = fontSize * 2.2; // Adjust as needed

      context.fillStyle =
        hoverCheck || clickCheck
          ? "rgba(0, 122, 255, 1)"
          : "rgba(220, 229, 243, 1)";
      context.beginPath();
      context.roundRect(
        x - boxWidth / 2,
        y + r + topMargin - boxHeight / 2,
        boxWidth,
        boxHeight,
        r * 0.02,
      );
      context.fill();

      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle =
        hoverCheck || clickCheck ? "white" : "rgba(92, 99, 128, 1)";
      context.font = `bold ${r * 0.05}px Inter`;
      context.fillText(node.data?.name ?? "", x, y + r + topMargin);
    }
  });
}

function createGradientArc(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  node: any,
) {
  const utilization = node?.data?.utilized ?? 0;
  const startAngle = -Math.PI / 2;
  const endAngle = startAngle + (utilization / 100) * 2 * Math.PI;

  // Create a EC2 gradient
  const gradientEC2 = context.createLinearGradient(x - r, y - r, x + r, y + r);
  // Add color stops
  gradientEC2.addColorStop(0, "rgba(199, 255, 150, 0.7)");
  gradientEC2.addColorStop(0.12, "rgba(115, 238, 186, 0.7)");
  gradientEC2.addColorStop(0.29, "rgba(74, 218, 114, 0.7)");
  gradientEC2.addColorStop(0.44, "rgba(44, 203, 117, 0.7)");
  gradientEC2.addColorStop(0.83, "rgba(22, 214, 122, 0.7)");
  gradientEC2.addColorStop(0.94, "rgba(47, 250, 177, 0.7)");
  gradientEC2.addColorStop(0.99, "rgba(47, 250, 177, 0.7)");

  // Create a EKS gradient
  const gradientEKS = context.createLinearGradient(x - r, y - r, x + r, y + r);
  gradientEKS.addColorStop(0, "rgba(240, 159, 71, 0.7)");
  gradientEKS.addColorStop(1, "rgba(240, 159, 71, 0.7)");

  const gradientEBS = context.createLinearGradient(x + r, y, x - r, y);
  gradientEBS.addColorStop(0, "rgba(33, 81, 245, 0.7)");
  gradientEBS.addColorStop(1, "rgba(202,211,245,1)");

  //  For the EBS Volume function call, there no data needed like above
  if (!node.data) {
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + (node.percentage / 100) * 2 * Math.PI;
    context.beginPath();
    context.arc(x, y, r * 0.9, startAngle, endAngle);
    context.lineWidth = r * 0.08;
    context.strokeStyle = gradientEBS; // Color for utilization arc
    context.lineCap = "round";
    context.stroke();
    context.closePath();
  } else {
    // Draw the utilization circle
    context.beginPath();
    context.arc(x, y, r * 0.9, startAngle, endAngle);
    context.lineWidth = r * 0.08;
    context.strokeStyle =
      node?.data?.type === "EC2" ? gradientEC2 : gradientEKS; // Color for utilization arc
    context.lineCap = "round";
    context.stroke();
    context.closePath();
  }
}

function createEBSVolumeTag(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  node: any,
  transform: d3.ZoomTransform,
  opacity: number,
  zoomThreshold: number,
) {
  // for children ebs volume circle
  const fillStyle = `rgba(0, 122, 255, ${transform.k > zoomThreshold ? 1 : 0})`;
  const lineWidth = r * 0.07;
  const strokeStyle = `rgba(220, 229, 243, ${transform.k > zoomThreshold ? 1 : 0})`;
  drawCircle(
    context,
    x + r * -0.7,
    y + r * -0.7,
    r * 0.2,
    fillStyle,
    opacity,
    lineWidth,
    strokeStyle,
  );

  // for children ebs volume
  context.fillStyle = `rgba(255, 255, 255,${transform.k > zoomThreshold ? 1 : 0} )`;
  context.globalAlpha = 1;
  context.font = `bolder ${r * 0.15}px Inter`;
  context.fillText(`${node.data?.ebsVolume ?? 0}`, x + r * -0.7, y + r * -0.7);
}

function largeNodeTexts(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  node: any,
  transform: d3.ZoomTransform,
  icons: { EC2: HTMLImageElement; EKS: HTMLImageElement },
  type?: string,
) {
  const iconSize = r * 0.4; // Set the desired icon size

  // Draw the icon at the center of the circle
  const icon = node.data?.type === "EC2" ? icons.EC2 : icons.EKS;
  context.drawImage(
    icon,
    x - iconSize / 2,
    y - iconSize / 2 - r * 0.5,
    iconSize,
    iconSize,
  );

  const fontSize = r * 0.1;
  context.font = `${fontSize}px Inter`;
  const textWidth = context.measureText(node.data?.type ?? "").width;
  const boxWidth = textWidth + fontSize * 0.8; // Add padding
  const boxHeight = fontSize * 1.8; // Adjust as needed
  context.fillStyle =
    node.data.type === "EC2"
      ? "rgba(37, 207,119, 0.3)"
      : node.data.type === "EKS"
        ? "rgba(255,241,189, 0.5)"
        : "none";
  context.beginPath();
  context.roundRect(
    x - boxWidth / 2,
    y + r * -0.25,
    boxWidth,
    boxHeight,
    1 + r * 0.01,
  );
  context.fill();

  context.fillStyle =
    node.data?.type === "EC2" ? "rgba(24, 146,77, 1)" : "rgba(239,153,70,1)";
  context.font = `bold ${fontSize}px Inter`;
  const twTYpe = context.measureText(node.data?.type ?? "").width;
  type === "drill"
    ? context.fillText(node.data?.type ?? "", x - twTYpe / 2, y + r * -0.12)
    : context.fillText(node.data?.type ?? "", x, y + r * -0.15);

  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "rgb(92,99,128)";
  context.font = `bold ${r * 0.11}px Inter`;
  context.fillText(node.data?.id ?? "", x, y + r * 0.03);

  const volumeTexts = [
    {
      text: `${node.data.usedVolume}`,
      fontSize: r * 0.2,
      fontWeight: "bolder",
      fontFamily: "Inter",
    },
    {
      text: `/${node.data?.totalVolume} GiB`,
      fontSize: r * 0.13,
      fontWeight: "normal",
      fontFamily: "Inter",
    },
  ];

  drawTextWithMultipleStyles(
    context,
    volumeTexts[0],
    volumeTexts[1],
    x,
    y + r * 0.32,
    r * 0.12,
    true,
  );

  // Grouping the utilized percentage and the utilized circle
  const radius = r * 0.025;
  const checkDigit = Number(node.data.utilized) < 11; // single digit messes up alignment this is to check
  context.font = `${r * 0.1}px Inter`;
  const utilTextWidth = context.measureText(
    `${node.data?.utilized}% utilized`,
  ).width;
  const padding = r * 0.31;
  const totalWidth = radius + utilTextWidth; // last item is padding
  let currentX = x - totalWidth / 2;

  const utilizedColor =
    node.data?.utilized > 50
      ? "rgba(31, 199, 120, 1)"
      : node.data?.utilized > 25
        ? "rgba(251, 151, 13, 1)"
        : "rgba(250, 22, 73, 1)";

  context.beginPath();
  context.arc(currentX, y + r * 0.6, radius, 0, 2 * Math.PI, false);
  context.fillStyle = utilizedColor;
  context.fill();
  context.closePath();

  currentX += radius + padding + (checkDigit ? -r * 0.025 : 0);

  context.fillStyle = "rgba(92, 99, 128, 1)";
  context.font = `${r * 0.1}px Inter`;
  context.fillText(`${node.data?.utilized}% utilized`, currentX, y + r * 0.6);
}

function defaultTexts(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  node: any,
  transform: d3.ZoomTransform,
  icons: { EC2: HTMLImageElement; EKS: HTMLImageElement },
) {
  const iconSize = r * 0.4; // Set the desired icon size

  // Draw the icon at the center of the circle
  const icon = node.data?.type === "EC2" ? icons.EC2 : icons.EKS;
  context.drawImage(
    icon,
    x - iconSize / 2,
    y - iconSize / 2 - r * 0.4,
    iconSize,
    iconSize,
  );

  // for children label
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "rgb(92,99,128)";
  context.font = `${r * 0.2}px Inter`;
  context.fillText(node.data?.name ?? "", x, y + r * 0.35);

  // for children type box
  const fontSize = r * 0.2;
  context.font = `${fontSize}px Inter`;
  const textWidth = context.measureText(node.data?.type ?? "").width;
  const boxWidth = textWidth + fontSize * 0.5; // Add padding
  const boxHeight = fontSize * 1.5; // Adjust as needed
  context.fillStyle =
    node.data.type === "EC2"
      ? "rgba(37, 207,119, 0.3)"
      : node.data.type === "EKS"
        ? "rgba(255,241,189, 0.5)"
        : "none";
  context.beginPath();
  context.roundRect(
    x - boxWidth / 2,
    y + r * -0.11,
    boxWidth,
    boxHeight,
    1 + r * 0.05,
  );
  context.fill();

  // for children type
  context.fillStyle =
    node.data?.type === "EC2" ? "rgba(24, 146,77, 1)" : "rgba(239,153,70,1)";
  context.font = `${r * 0.2}px Inter`;
  context.fillText(node.data?.type ?? "", x, y + r * 0.05);
}

function drawConnectedNodes(
  node: d3.HierarchyCircularNode<Datum>,
  context: CanvasRenderingContext2D,
  transform: d3.ZoomTransform,
  icon: HTMLImageElement,
  hoveredEBSNode: d3.HierarchyCircularNode<EbsData> | null = null,
  clickedEBSNode: d3.HierarchyCircularNode<EbsData> | null = null,
  type?: string,
) {
  // console.log(node, clickedEBSNode);
  const canvasType = type === "drill";
  // console.log(canvasType);
  // if (!isClickedNode) return;
  const largeX = canvasType ? transform.x : transform.applyX(node.x);
  const largeY = canvasType ? transform.y : transform.applyY(node.y);
  const largeR = canvasType ? transform.k * DRILL_RADIUS : transform.k * node.r;
  // console.log(largeX, largeY, largeR);
  const numberOfSmallNodes = node.data.ebsData?.length ?? 0;
  const angleStep = (2 * Math.PI) / numberOfSmallNodes;
  const distance = largeR * 2; // Distance from the center of the large node to the small nodes

  node.data.ebsData?.forEach((ebsNode: any, index: number) => {
    const angle = angleStep * index;
    const smallX = largeX + distance * Math.cos(angle);
    const smallY = largeY + distance * Math.sin(angle);
    const smallR = largeR * 0.5;
    const iconSize = smallR * 0.8; // Set the desired icon size

    // Calculate the gradient start and end points based on the angle
    const gradientStartX = largeX + Math.cos(angle) * smallR;
    const gradientStartY = largeY + Math.sin(angle) * smallR;
    const gradientEndX = smallX - Math.cos(angle) * smallR;
    const gradientEndY = smallY - Math.sin(angle) * smallR;

    const lineGradient = context.createLinearGradient(
      gradientStartX,
      gradientStartY,
      gradientEndX,
      gradientEndY,
    );
    lineGradient.addColorStop(
      0.6,
      node.data.type === "EC2"
        ? "rgba(201, 242, 221, 1)"
        : "rgba(255, 241, 189, 1)",
    );

    lineGradient.addColorStop(1, "rgba(63, 114, 248, 1)");

    // Draw the connecting line
    context.beginPath();
    context.moveTo(largeX, largeY);
    context.lineTo(smallX, smallY);
    context.strokeStyle = lineGradient;
    context.lineWidth = smallR * 0.05;
    context.stroke();
    context.closePath();

    const shadowColor =
      (hoveredEBSNode && ebsNode.id === hoveredEBSNode.id) ||
      (clickedEBSNode && ebsNode.id === clickedEBSNode.id)
        ? "rgba(0, 122, 255, 0.4)"
        : "rgba(0, 0, 0, 0.1)";

    setShadow(context, shadowColor, 26.5, 0, 0);

    const fillStyle = "rgba(255, 255, 255, 1)";
    drawCircle(context, smallX, smallY, smallR, fillStyle);
    context.fillStyle = "rgba(255, 255, 255, 1)";
    context.beginPath();
    context.arc(smallX, smallY, smallR, 0, 2 * Math.PI, true);
    context.fill();
    context.closePath();

    resetShadow(context);

    createGradientArc(context, smallX, smallY, smallR, ebsNode);

    context.drawImage(
      icon,
      smallX - iconSize / 2,
      smallY - iconSize / 2 - smallR * 0.3,
      iconSize,
      iconSize,
    );

    context.fillStyle = "rgba(92, 99, 128, 1)";
    context.font = `600 ${smallR * 0.17}px Inter`;
    const textWidth = context.measureText(ebsNode.id ?? "").width;
    canvasType
      ? context.fillText(
          ebsNode.id,
          smallX - textWidth / 2,
          smallY + smallR * 0.15,
        )
      : context.fillText(ebsNode.id, smallX, smallY + smallR * 0.1);

    const volumeTexts = [
      {
        text: `${ebsNode.usedVolume}`,
        fontSize: smallR * 0.16,
        fontWeight: "bolder",
        fontFamily: "Inter",
      },
      {
        text: `/${ebsNode.totalVolume} GiB`,
        fontSize: smallR * 0.16,
        fontWeight: "normal",
        fontFamily: "Inter",
      },
    ];

    drawTextWithMultipleStyles(
      context,
      volumeTexts[0],
      volumeTexts[1],
      smallX,
      smallY + smallR * 0.4,
      smallR * 0.01,
      false,
      4.2,
      "EBS",
    );
  });
}

const ToolbarBtnWrapper = tw.div`w-[108px] h-[54px] flex bg-white shadow-toolbar rounded-lg overflow-hidden`;

const ToolbarWrapper = tw.div`absolute bottom-[23px] left-[36px] flex gap-3 z-50`;

function ToolbarBtn({
  Icon,
  id,
  colorMode,
  active,
  onClick,
}: {
  Icon: typeof ZoomInIcon;
  colorMode?: "fill" | "stroke";
  id: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <div
      id={id}
      className={clsx(
        "w-[50%] flex items-center justify-center cursor-pointer group hover:bg-primary-600",
        active ? "bg-primary-600" : "bg-white",
      )}
      onClick={onClick}
    >
      <Icon
        className={clsx(
          colorMode === "fill"
            ? active
              ? "fill-primary-50"
              : "fill-primary-900"
            : active
              ? "stroke-primary-50"
              : "stroke-primary-900",
          colorMode === "fill"
            ? "group-hover:fill-primary-50"
            : "group-hover:stroke-primary-50",
        )}
      />
    </div>
  );
}

function calculateMaxZoomLevel(
  nodes: d3.HierarchyCircularNode<Datum>[],
  width: number,
  height: number,
): number {
  const maxRadiusNode = d3.max(nodes, (d) => d.r) || 1; // Find the node with the maximum radius
  const scaleX = width / 2 / maxRadiusNode; // Calculate the scale factor for the x-axis
  const scaleY = height / 2 / maxRadiusNode; // Calculate the scale factor for the y-axis
  return Math.min(scaleX, scaleY, MAX_NODE_RADIUS / maxRadiusNode); // Return the minimum scale factor ensuring the radius does not exceed the desired maximum radius
}

function calculateDynamicThreshold(minZoom: number, maxZoom: number): number {
  return minZoom + (maxZoom - minZoom) / 3;
}
