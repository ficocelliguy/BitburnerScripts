/** @param {NS} ns */
export async function main(ns) {
  ns.ui.openTail();
  ns.clearLog();
  ns.disableLog('ALL');
  ns.printRaw(
    <div style={{ margin: '8px' }}>
      <ThemedText ns={ns} text="This is a themed text block!" />
    </div>,
  );
  ns.printRaw(<ThemedButton ns={ns} label="Click Me, I'm A Button!" onClick={() => ns.toast('Button clicked!')} />);

  await new Promise(() => {}); // Prevent the script from exiting, so react components can still use ns methods
}

/**
 * A simple text block component that can be used in the game's UI.
 * @param {NS} ns - netscript api
 * @param {string} text - the text to display
 */
function ThemedText({ ns, text }) {
  const theme = ns.ui.getTheme();
  const fontStyle = ns.ui.getStyles();
  return <div style={{ ...fontStyle, color: theme.primary }}>{text}</div>;
}

/**
 * A simple button component that can be used in the game's UI.
 * @param {NS} ns - netscript api
 * @param {string} label - the label for the button
 * @param {function} onClick - the function to call when the button is clicked
 */
function ThemedButton({ ns, label, onClick }) {
  const [isHovered, setIsHovered] = React.useState(false);
  return (
    <button
      style={getButtonStyle(ns, isHovered)}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {label}
    </button>
  );
}

/**
 * Returns the style for the primary button based on its state.
 * @param {NS} ns - netscript api
 * @param {boolean} isHovered - whether the button is being hovered
 */
function getButtonStyle(ns, isHovered = false) {
  const theme = ns.ui.getTheme();
  const fontStyle = ns.ui.getStyles();
  return {
    ...fontStyle,
    transition: `background-color 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms, box-shadow 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms, border-color 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms, color 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms`,
    color: theme.primary,
    backgroundColor: isHovered ? theme.backgroundprimary : theme.button,
    border: `1px solid ${theme.well}`,
    minWidth: '64px',
    padding: '6px 8px',
    margin: '8px',
    cursor: 'pointer',
  };
}

// colors from the default theme, for reference.
const themeColors = {
  primarylight: '#0f0',
  primary: '#0c0',
  primarydark: '#090',
  successlight: '#0f0',
  success: '#0c0',
  successdark: '#090',
  errorlight: '#f00',
  error: '#c00',
  errordark: '#900',
  secondarylight: '#AAA',
  secondary: '#888',
  secondarydark: '#666',
  warninglight: '#ff0',
  warning: '#cc0',
  warningdark: '#990',
  infolight: '#69f',
  info: '#36c',
  infodark: '#039',
  welllight: '#444',
  well: '#222',
  white: '#fff',
  black: '#000',
  hp: '#dd3434',
  money: '#ffd700',
  hack: '#adff2f',
  combat: '#faffdf',
  cha: '#a671d1',
  int: '#6495ed',
  rep: '#faffdf',
  disabled: '#66cfbc',
  backgroundprimary: '#000',
  backgroundsecondary: '#000',
  button: '#333',
  maplocation: '#ffffff',
  bnlvl0: '#ffff00',
  bnlvl1: '#ff0000',
  bnlvl2: '#48d1cc',
  bnlvl3: '#0000ff',
};
