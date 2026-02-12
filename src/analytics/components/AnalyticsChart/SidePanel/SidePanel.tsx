/* eslint-disable @typescript-eslint/no-explicit-any */

import { countInstancesAndVolumes, findNodeById } from '../../common/helpers';
import { Datum } from '../AnaylyticsChart';

import { ChildView, DefaultView, EBSView, ParentView } from './Views';

export interface node {
  message: string;
  result?: Datum;
}

export default function SidePanel({ data, nodeID }: { data: Datum; nodeID: string }) {
  const { eksCount, ec2Count, totalEbsVolume } = countInstancesAndVolumes(data);
  // console.log(nodeID);

  if (!nodeID) {
    return null;
  }

  const node: node = findNodeById({ data, searchId: nodeID });

  return (
    <div className="absolute top-0 right-0 h-full w-[380px] bg-white shadow-toolbar rounded-b-[12px]  px-[35px] py-[30px] z-50">
      <div className="overflow-hidden h-[100%] flex">
        {node.message === 'parent' ? (
          <ParentView data={node} />
        ) : node.message === 'child' ? (
          <ChildView data={node} />
        ) : node.message === 'ebs' ? (
          <EBSView data={node} />
        ) : (
          <DefaultView eksCount={eksCount} ec2Count={ec2Count} totalEbsVolume={totalEbsVolume} />
        )}
      </div>
    </div>
  );
}
