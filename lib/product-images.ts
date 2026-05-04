const productImages = [
  {
    match: ["paracetamol", "ibuprofen", "amoxicillin", "metformin", "tablet", "medicine"],
    url: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=900&q=80",
  },
  {
    match: ["blood pressure", "monitor"],
    url: "https://images.unsplash.com/photo-1612277795421-9bc7706a4a34?auto=format&fit=crop&w=900&q=80",
  },
  {
    match: ["thermometer"],
    url: "https://images.unsplash.com/photo-1583947581924-a31fc6e79f02?auto=format&fit=crop&w=900&q=80",
  },
  {
    match: ["test kit", "covid"],
    url: "https://images.unsplash.com/photo-1585435557343-3b092031a831?auto=format&fit=crop&w=900&q=80",
  },
  {
    match: ["sanitizer"],
    url: "https://images.unsplash.com/photo-1584744982491-665216d95f8b?auto=format&fit=crop&w=900&q=80",
  },
  {
    match: ["oximeter", "insulin", "glucose"],
    url: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80",
  },
];

export function getProductImage(name: string, imageUrl?: string | null) {
  if (imageUrl) {
    return imageUrl;
  }

  const normalizedName = name.toLowerCase();
  return (
    productImages.find((image) =>
      image.match.some((token) => normalizedName.includes(token)),
    )?.url ??
    "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=80"
  );
}
