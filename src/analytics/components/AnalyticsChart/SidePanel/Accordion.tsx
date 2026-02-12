import { useState } from 'react';
import tw from 'twin.macro';

import ArrowDownIcon from '~/shared/assets/icons/arrowdown.svg';
import Typography from '~/shared/components/Typography';

import { InstanceHeader } from './Views';

export default function Accordion({
  children,
  Header,
}: {
  children: React.ReactNode;
  Header: ({ isOpen, toggleOpen }: { isOpen: boolean; toggleOpen: () => void }) => JSX.Element;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOpen = () => {
    setIsOpen(!isOpen);
  };
  return (
    <div className="">
      <div className=" cursor-pointer">
        <Header isOpen={isOpen} toggleOpen={toggleOpen} />
      </div>
      <div className="">{isOpen && <>{children}</>}</div>
    </div>
  );
}

export function AccordionHeader({
  data,
  isOpen,
  toggleOpen,
}: {
  data: { icon: string; count: number; type: string };
  isOpen: boolean;
  toggleOpen: () => void;
}) {
  const text =
    data.type === 'EC2' ? 'EC2 Instances' : data.type === 'EKS' ? 'EKS Nodes' : 'EBS Volumes';

  return (
    <div onClick={toggleOpen}>
      <InstanceHeader
        data={{ icon: data.icon, count: data.count, type: data.type }}
        icon={
          <ArrowDownIcon
            className={` transform transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        }
      />
    </div>
  );
}

const HeaderContainer = tw.div`flex items-center justify-between w-full h-[103px] border-b border-b-primary-70`;
