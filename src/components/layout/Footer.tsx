export function Footer() {
  return (
    <footer className="footer">
      <span className="footer__logo">KIMCHI</span>
      <span className="footer__copyright">
        © {new Date().getFullYear()} KIMCHI. All rights reserved.
      </span>
    </footer>
  );
}
