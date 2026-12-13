/** @param {NS} ns */
export async function main(ns) {
  ns.ui.openTail();
  ns.clearLog();
  ns.disableLog('ALL');
  ns.printRaw(<ThemedText ns={ns} text="This is a themed text block!" />);
  ns.printRaw(<ThemedButton ns={ns} label="Click Me, I'm A Button!" onClick={() => ns.toast('Button clicked!')} />);
  ns.printRaw(
    <ThemedInput
      ns={ns}
      placeholder="Type input here..."
      onChange={(e) => ns.toast(`Input changed: ${e.target.value}`)}
    />,
  );

  await new Promise(() => ({})); // Prevent the script from exiting, so react components can still use ns methods
}

/**
 * A simple text block component that can be used in the game's UI.
 * @param {NS} ns - netscript api
 * @param {string} text - the text to display
 */
export function ThemedText({ ns, text }) {
  const theme = ns.ui.getTheme();
  const fontStyle = ns.ui.getStyles();
  return <div style={{ ...fontStyle, color: theme.primary, padding: '8px' }}>{text}</div>;
}

/**
 * A simple button component that can be used in the game's UI.
 * @param {NS} ns - netscript api
 * @param {string} label - the label for the button
 * @param {function} onClick - the function to call when the button is clicked
 */
export function ThemedButton({ ns, label, onClick }) {
  const [isHovered, setIsHovered] = React.useState(false);
  const theme = ns.ui.getTheme();
  const fontStyle = ns.ui.getStyles();
  const buttonStyles = {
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

  return (
    <button
      style={buttonStyles}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {label}
    </button>
  );
}

/**
 * A simple text input themed for the game's UI
 * @param {NS} ns - netscript api
 * @param {string} placeholder - the placeholder text for the input
 * @param {string | number } value - the starting value for the component
 * @param {function} onChange - the function to call when the input value changes
 */
export function ThemedInput({ ns, placeholder = '', value = '', onChange }) {
  const [currentValue, setCurrentValue] = React.useState(value);
  const [isFocused, setIsFocused] = React.useState(false);
  const theme = ns.ui.getTheme();
  const fontStyle = ns.ui.getStyles();
  const inputStyles = {
    ...fontStyle,
    color: theme.primary,
    backgroundColor: theme.well,
    border: `0`,
    borderBottom: `2px solid ${isFocused ? theme.primary : theme.primarydark}`,
    outline: `0`,
    padding: '6px 8px',
    margin: '8px',
  };

  function handleChange(event) {
    setCurrentValue(event.target.value);
    onChange(event);
  }

  return (
    <input
      style={inputStyles}
      placeholder={placeholder}
      value={currentValue}
      onChange={handleChange}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
    />
  );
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
