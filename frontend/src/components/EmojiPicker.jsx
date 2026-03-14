import { useState, useRef, useEffect } from 'react';

const EMOJI_CATEGORIES = {
  '😊': ['😀','😁','😂','🤣','😃','😄','😅','😆','😉','😊','😋','😎','😍','🥰','😘','😗','😙','😚','🙂','🤗','🤩','🤔','🤨','😐','😑','😶','🙄','😏','😣','😥','😮','🤐','😯','😪','😫','🥱','😴','😌','😛','😜','😝','🤤','😒','😓','😔','😕','🙃','🤑','😲','☹️','🙁','😖','😞','😟','😤','😢','😭','😦','😧','😨','😩','🤯','😬','😰','😱','🥵','🥶','😳','🤪','😵','😡','😠','🤬','😷','🤒','🤕','🤢','🤮','🤧','😇','🥳','🥴','🥺','🤠','🤡','🤥','🤫','🤭','🧐','🤓'],
  '👋': ['👋','🤚','🖐️','✋','🖖','👌','🤌','🤏','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','🖕','👇','☝️','👍','👎','✊','👊','🤛','🤜','👏','🙌','🫶','👐','🤲','🤝','🙏','✍️','💅','🤳','💪','🦾','🦿','🦵','🦶','👂','🦻','👃','🫀','🫁','🧠','🦷','🦴','👀','👁️','👅','👄','💋','🫦'],
  '❤️': ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❣️','💕','💞','💓','💗','💖','💘','💝','💟','☮️','✝️','☯️','🔥','💥','✨','🌟','⭐','🌈','🎉','🎊','🎈','🎁','🏆','🥇','🎯'],
  '😂': ['😂','💀','🗿','🤡','😭','😩','🥲','😤','🤦','🤷','🙃','👀','🫠','💅','🧏','🤌','👁️👄👁️','🫶','💯','🔥','❄️','👏','🫡','🥹','😮‍💨'],
  '🐶': ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🙈','🙉','🙊','🐔','🐧','🐦','🦆','🦅','🦉','🦇','🐺','🐗','🐴','🦄','🐝','🐛','🦋','🐌','🐞','🐜','🦟','🦗','🕷️','🦂','🐢','🐍','🦎','🦖','🦕','🐙','🦑','🦐','🦞','🦀','🐡','🐠','🐟','🐬','🐳','🐋','🦈','🐊','🐅','🐆','🦓','🦍','🦧','🦣','🐘','🦛','🦏','🐪','🐫','🦒','🦘','🦬','🐃','🐂','🐄','🐎','🐖','🐏','🐑','🦙','🐐','🦌','🐕','🐩','🦮','🐕‍🦺','🐈','🐈‍⬛','🪶','🐓','🦃','🦤','🦚','🦜','🦢','🦩','🕊️'],
  '🍕': ['🍕','🍔','🌮','🌯','🥙','🧆','🥚','🍳','🥘','🍲','🫕','🥣','🥗','🍿','🧂','🥫','🍱','🍘','🍙','🍚','🍛','🍜','🍝','🍠','🍢','🍣','🍤','🍥','🥮','🍡','🧁','🍰','🎂','🍮','🍭','🍬','🍫','🍿','🍩','🍪','🌰','🥜','🍯','🧃','🥤','🧋','☕','🍵','🫖','🍶','🍺','🍻','🥂','🍷','🥃','🍸','🍹','🧉','🍾'],
  '⚽': ['⚽','🏀','🏈','⚾','🥎','🎾','🏐','🏉','🥏','🎱','🏓','🏸','🏒','🥍','🏏','🪃','🥅','⛳','🪁','🎿','🛷','🥌','🎯','🎱','🎮','🕹️','🎲','♟️','🎭','🎨','🧵','🧶','🪡','🪢','🎤','🎧','🎼','🎹','🥁','🪘','🎷','🎺','🎸','🪕','🎻','🎬','🏹'],
  '🌍': ['🌍','🌎','🌏','🌐','🗺️','🏔️','⛰️','🌋','🗻','🏕️','🏖️','🏜️','🏝️','🏞️','🏟️','🏛️','🏗️','🧱','🪨','🪵','🛖','🏠','🏡','🏢','🏣','🏤','🏥','🏦','🏨','🏩','🏪','🏫','🏬','🏭','🏯','🏰','💒','🗼','🗽','⛪','🕌','🛕','🕍','⛩️','🕋','⛲','⛺','🌁','🌃','🏙️','🌄','🌅','🌆','🌇','🌉','♨️','🎠','🛝','🎡','🎢','💈','🎪'],
};

const CATEGORY_ICONS = Object.keys(EMOJI_CATEGORIES);

export default function EmojiPicker({ onSelect, onClose }) {
  const [activeCategory, setActiveCategory] = useState(CATEGORY_ICONS[0]);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const displayed = EMOJI_CATEGORIES[activeCategory];

  return (
    <div
      ref={ref}
      className="absolute bottom-full mb-2 left-0 z-50 animate-scale-in"
      style={{
        width: '320px',
        background: '#14141f',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '16px',
        boxShadow: '0 8px 40px rgba(0,0,0,0.6)',
        overflow: 'hidden',
      }}
    >
      {/* Category tabs */}
        <div
          className="flex border-b overflow-x-auto"
          style={{ borderColor: 'rgba(255,255,255,0.06)', scrollbarWidth: 'none' }}
        >
          {CATEGORY_ICONS.map((icon) => (
            <button
              key={icon}
              onClick={() => setActiveCategory(icon)}
              className="flex-shrink-0 px-3 py-2 text-lg transition-all duration-150 hover:bg-white/5"
              style={{
                borderBottom: activeCategory === icon ? '2px solid #ff6b2b' : '2px solid transparent',
                opacity: activeCategory === icon ? 1 : 0.5,
              }}
            >
              {icon}
            </button>
          ))}
        </div>

      {/* Emoji grid */}
      <div
        className="p-2 overflow-y-auto"
        style={{ maxHeight: '220px', display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '2px' }}
      >
        {displayed.map((emoji, i) => (
          <button
            key={`${emoji}-${i}`}
            onMouseDown={(e) => { 
              e.preventDefault(); 
              onSelect(emoji); 
            }}
            className="w-8 h-8 flex items-center justify-center text-xl rounded-lg hover:bg-white/10 transition-all duration-100 hover:scale-125"
            title={emoji}
            style={{ fontSize: '18px', lineHeight: 1 }}
          >
            {emoji}
          </button>
        ))}
        {displayed.length === 0 && (
          <div className="col-span-8 text-center py-6 text-muted text-xs font-mono">
            No emoji found
          </div>
        )}
      </div>
    </div>
  );
}
