import authorPhoto from "@/assets/author-poorna.webp";

// Small author photo for bylines and the home page. A face next to the name is
// a trust signal that a generic icon is not.
const SIZES = {
  sm: "w-12 h-12",
  lg: "w-24 h-24 sm:w-28 sm:h-28",
} as const;

const AuthorAvatar = ({ size = "sm" }: { size?: keyof typeof SIZES }) => (
  <img
    src={authorPhoto}
    alt="Poorna Prudhvi Gurram"
    width={192}
    height={192}
    loading="lazy"
    decoding="async"
    className={`${SIZES[size]} rounded-full object-cover flex-shrink-0 border border-border`}
  />
);

export default AuthorAvatar;
