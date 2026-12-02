import { LinkButton } from './ui';

export default function Footer({ onRefs }) {
  return (
    <footer className="site-footer">
      <span>Prepared by IO &amp; Co. for Larkspur Provisions · Confidential</span>
      <LinkButton onClick={onRefs}>References</LinkButton>
    </footer>
  );
}
