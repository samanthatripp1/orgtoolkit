import { LinkButton } from './ui';

export default function Footer({ onRefs, onPresent }) {
  return (
    <footer className="site-footer">
      <span>Prepared by IO &amp; Co. for Larkspur Provisions · Confidential</span>
      <LinkButton onClick={onRefs}>References</LinkButton>
      <LinkButton onClick={onPresent}>Present</LinkButton>
    </footer>
  );
}
