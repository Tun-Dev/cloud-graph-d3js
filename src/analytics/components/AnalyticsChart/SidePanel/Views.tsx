/* eslint-disable @typescript-eslint/no-explicit-any */
import tw, { styled } from 'twin.macro';
import clsx from 'clsx';

import EC2Icon from '~/shared/assets/icons/ec2.png';
import EKSIcon from '~/shared/assets/icons/eks.png';
import EBSIcon from '~/shared/assets/icons/ebs.png';
import EC2GroupIcon from '~/shared/assets/icons/EC2group.png';
import EKSGroupIcon from '~/shared/assets/icons/EKSgroup.png';
import ArrowLeftIcon from '~/shared/assets/icons/arrowleft.svg';
import PrevIcon from '~/shared/assets/icons/prev.svg';
import NextIcon from '~/shared/assets/icons/next.svg';
import CopyIcon from '~/shared/assets/icons/copy.svg';
import Typography from '~/shared/components/Typography';
import Tag from '~/shared/components/Tag';
import Button from '~/shared/components/Buttons';

import { extractAllEbsData } from '../../common/helpers';

import { node } from './SidePanel';
import Accordion, { AccordionHeader } from './Accordion';
import Gauge from './Guage';

export function DefaultView({
  eksCount,
  ec2Count,
  totalEbsVolume,
}: {
  eksCount: number;
  ec2Count: number;
  totalEbsVolume: number;
}) {
  return (
    <MainContainer>
      <Typography variant="H5">Overview</Typography>

      <div className="flex flex-col h-[127px] border-b border-b-primary-70 gap-[5px]  pt-[25px]">
        <div className="flex items-baseline">
          <Typography className="text-[30px] ml-[9px]" fontWeight={700}>
            10
          </Typography>
          <Typography variant="p2">/20 GiB</Typography>
        </div>
        <div className="flex items-center gap-2">
          <Dot $percentage={50} />
          <Typography color="text-grey-1" variant="p2" fontWeight={700}>
            50% utilized
          </Typography>
        </div>
      </div>

      <div className="flex flex-col">
        <InstanceHeader data={{ icon: EBSIcon, count: totalEbsVolume }} />
        <InstanceHeader data={{ icon: EC2Icon, count: ec2Count }} />
        <InstanceHeader data={{ icon: EKSIcon, count: eksCount }} />
      </div>
    </MainContainer>
  );
}

export function ParentView({ data }: { data: node }) {
  // console.log(data);
  const icon = data?.result?.groupType === 'EC2' ? EC2GroupIcon : EKSGroupIcon;
  //   Gets all ebs data from the array to display in accordion
  const ebs = extractAllEbsData(data?.result);
  const type = data?.result?.groupType ?? '';

  return (
    <MainContainer>
      <ViewHeader data={{ icon: icon, type: type, header: data?.result?.name }} />

      <Accordion
        Header={({ isOpen, toggleOpen }) => (
          <AccordionHeader
            data={{
              icon,
              count: data?.result?.children?.length ?? 0,
              type: data?.result?.groupType ?? '',
            }}
            isOpen={isOpen}
            toggleOpen={toggleOpen}
          />
        )}
      >
        {data &&
          data?.result?.children?.map((child: any, index: number) => (
            <InstanceItems key={index} data={child} />
          ))}
      </Accordion>

      <Accordion
        Header={({ isOpen, toggleOpen }) => (
          <AccordionHeader
            data={{
              icon: EBSIcon,
              count: ebs.length,
              type: 'EBS',
            }}
            isOpen={isOpen}
            toggleOpen={toggleOpen}
          />
        )}
      >
        <div className="">
          {ebs.map((ebsData: any, index: number) => (
            <InstanceItems key={index} data={ebsData} />
          ))}
        </div>
      </Accordion>
    </MainContainer>
  );
}

export function ChildView({ data }: { data: node }) {
  // console.log(data);
  const icon = data?.result?.type === 'EC2' ? EC2Icon : EKSIcon;
  //   Gets all ebs data from the array to display in accordion
  const type = data?.result?.type ?? '';
  return (
    <MainContainer>
      <ViewHeader data={{ icon: icon, type: type, header: data?.result?.name }} />

      <div className="flex flex-col gap-[10px] mt-[15px]">
        <div className="flex items-center justify-between py-2">
          <Typography variant="p2" fontWeight={500} color="text-grey-1">
            ID
          </Typography>
          <div className="flex items-center gap-[10px]">
            <Typography variant="p2" fontWeight={700}>
              {data?.result?.id}
            </Typography>
            <CopyIcon />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-[10px]">
          <Typography variant="p2" fontWeight={500} color="text-grey-1" className="mr-[10px]">
            Tags: (2)
          </Typography>
          <InstanceTag text={data?.result?.name ?? ''} />
          <InstanceTag text={data?.result?.name ?? ''} />
        </div>
      </div>

      <Accordion
        Header={({ isOpen, toggleOpen }) => (
          <AccordionHeader
            data={{
              icon: EBSIcon,
              count: data?.result?.ebsData?.length ?? 0,
              type: 'EBS',
            }}
            isOpen={isOpen}
            toggleOpen={toggleOpen}
          />
        )}
      >
        {data &&
          data?.result?.ebsData?.map((ebsData: any, index: number) => (
            <InstanceItems key={index} data={ebsData} />
          ))}
      </Accordion>
    </MainContainer>
  );
}

export function EBSView({ data }: { data: node }) {
  console.log(data);
  return (
    <MainContainer className="relative">
      <ViewHeader
        data={{
          icon: EBSIcon,
          type: 'EBS',
          header: data?.result?.name,
          usedVolume: data.result?.usedVolume,
          totalVolume: data.result?.totalVolume,
          percentage: data.result?.percentage,
        }}
      />

      <div className="flex flex-col gap-[10px] mt-[15px]">
        <div className="flex items-center justify-between py-2">
          <Typography variant="p2" fontWeight={700} color="text-grey-1">
            ID
          </Typography>
          <Typography color="text-azure" variant="p2" fontWeight={500} className=" underline">
            {data?.result?.id}
          </Typography>
        </div>
        <div className="flex items-center justify-between py-2">
          <Typography variant="p2" fontWeight={700} color="text-grey-1">
            Datafy Status
          </Typography>
          <Tag text="Managed" variant="green" />
        </div>
        <div className="flex items-center justify-between py-2">
          <Typography variant="p2" fontWeight={700} color="text-grey-1">
            Type
          </Typography>
          <Typography variant="p2" fontWeight={700}>
            GP2
          </Typography>
        </div>
        <div className="flex flex-wrap items-center gap-[10px]">
          <Typography variant="p2" fontWeight={700} color="text-grey-1" className="mr-[10px]">
            Tags: (2)
          </Typography>
          <InstanceTag text={data?.result?.name ?? ''} />
          <InstanceTag text={data?.result?.name ?? ''} />
        </div>
      </div>

      <div className=" mt-[15px] flex flex-col gap-2">
        <GuageContainer>
          <div className="w-[45%]">
            <div className="flex items-center gap-[6px]">
              <Dot width="12px" height="12px" $percentage={60} />
              <Typography variant="H5">Bandwidth</Typography>
            </div>
            <Typography variant="p3" fontWeight={500} color="text-grey-1">
              Data transfer rate
            </Typography>
          </div>
          <Gauge percentage={50} value={830} start={125} end={1000} type="MiB/s" />
        </GuageContainer>

        <GuageContainer>
          <div className="w-[45%]">
            <div className="flex items-center gap-[6px]">
              <Dot width="12px" height="12px" $percentage={60} />
              <Typography variant="H5">Throughput</Typography>
            </div>
            <Typography variant="p3" fontWeight={500} color="text-grey-1">
              Input/Output Operations
            </Typography>
          </div>
          <Gauge percentage={70} value={1200} start={3000} end={1600} type="MiB/s" />
        </GuageContainer>
      </div>

      <div className=" absolute flex justify-between bottom-0 w-full">
        <Button variant="transparent" className="border border-primary-70">
          <PrevIcon />
          Previous
        </Button>
        <Button variant="transparent" className="border border-primary-70">
          Next
          <NextIcon />
        </Button>
      </div>
    </MainContainer>
  );
}

function ViewHeader({ data }: { data: any }) {
  return (
    <div className="flex flex-col">
      <div className="flex items-center">
        <ArrowLeftIcon className="w-[24px] h-[24px]" />
        <Typography variant="H5">{data.header}</Typography>
      </div>

      <div className="flex h-[127px] border-b border-b-primary-70 gap-[25px] items-center">
        <img src={data.icon} alt="ec2" className="w-[87px] h-[87px]" />
        <div className="flex flex-col gap=[5px]">
          <div className="flex items-center gap-[10px]">
            <Tag
              text={data.type}
              variant={data.type === 'EKS' ? 'eks' : data.type === 'EC2' ? 'ec2' : 'ebs'}
            />
            <div className="flex items-baseline">
              <Typography className="text-[30px]" fontWeight={700}>
                {data.usedVolume ?? 10}
              </Typography>
              <Typography variant="p2">/{data.totalVolume ?? 20} GiB</Typography>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Dot $percentage={data.percentage ?? 50} />
            <Typography color="text-status-grey" variant="p2" fontWeight={700}>
              {data.percentage ?? 50}% utilized
            </Typography>
          </div>
        </div>
      </div>
    </div>
  );
}

export function InstanceHeader({ data, icon }: { data: any; icon?: React.ReactNode }) {
  const text =
    data.type === 'EC2' ? 'EC2 Instances' : data.type === 'EKS' ? 'EKS Nodes' : 'EBS Volumes';

  return (
    <InstanceContainer>
      <div className="flex items-center gap-[15px]">
        <img src={data.icon} alt="" className="w-[60px]" />

        <Typography variant="H3" fontWeight={600}>
          {data.count}
        </Typography>
        <Typography variant="p2" color="text-primary-800">
          {text}
        </Typography>
      </div>
      {icon}
    </InstanceContainer>
  );
}

function InstanceItems({ data }: { data: any }) {
  return (
    <div className="px-[16px] py-[10px] border-b border-b-primary-70 mb-[8px]">
      <div className="flex flex-col gap-[9px]">
        <Typography variant="p1" fontWeight={600}>
          {data.name}
        </Typography>
        {data.type === 'EC2' && <Typography variant="p2">opensearch-node1-datafy</Typography>}
        {!data.type && <Typography variant="p2">i-0959c5f0a0939b5d9</Typography>}
        <div className="flex items-center gap-2">
          <div className="flex">
            <Typography variant="p2" color="text-grey-1" fontWeight={700}>
              {data.usedVolume}
            </Typography>
            <Typography variant="p2" color="text-grey-1">
              /{data.totalVolume} GiB
            </Typography>
          </div>
          <div className="flex items-center gap-[7px]">
            <Dot $percentage={data.utilized || data.percentage} />
            <Typography color="text-status-grey" variant="p2" fontWeight={400}>
              {data.utilized || data.percentage}% utilized
            </Typography>
          </div>
        </div>
        {!data.type && <Tag text="Managed" variant="green" />}
      </div>
    </div>
  );
}

function InstanceTag({ text }: { text: string }) {
  return (
    <div className="py-[8px] px-[14px] bg-primary-50 border border-primary-70 rounded-[8px] w-fit ">
      <Typography variant="p2" color="text-grey-1">
        {text}
      </Typography>
    </div>
  );
}

const MainContainer = tw.div`w-full flex flex-col flex-1 gap-[15px] overflow-auto`;

const Dot = styled.div<{ $percentage: number; width?: string; height?: string }>(
  ({ $percentage, width = '8px', height = '8px' }) => [
    tw`rounded-full`,
    { width, height },
    $percentage > 50 ? tw`bg-[#1FC778]` : $percentage > 25 ? tw`bg-[#FB970D]` : tw`bg-[#FA1649]`,
  ]
);

const InstanceContainer = tw.div`flex items-center justify-between w-full h-[103px] border-b border-b-primary-70`;

const GuageContainer = tw.div`w-full h-[120px] rounded-[9px] bg-background py-[20px] px-[14px] flex items-center justify-between`;
