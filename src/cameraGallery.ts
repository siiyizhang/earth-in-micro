// Sample images for the two camera albums under "Dual cameras" (Siyi, 2026-12-19).
// Add files to public/images/cameras/<overview|closeup>/ and list them here, in display order.
export type GalleryImage = { src: string; alt: string; width: number; height: number }

export const cameraGalleries: { id: 'overview' | 'closeup'; title: string; images: GalleryImage[] }[] = [
  { id: 'overview', title: 'Taken with the overview camera', images: [
    { src: '/images/cameras/overview/overview-01.webp', width: 1200, height: 900, alt: 'Overview camera image in dark field of a whole aquatic insect larva in a sample dish, with a 2 mm scale bar' },
    { src: '/images/cameras/overview/overview-02.webp', width: 720, height: 540, alt: 'Overview camera image in dark field of an amphipod next to the tail of an insect larva, with a 2 mm scale bar' },
    { src: '/images/cameras/overview/overview-03.webp', width: 720, height: 540, alt: 'Overview camera image in dark field of a segmented aquatic insect larva, with a 2 mm scale bar' },
  ] },
  { id: 'closeup', title: 'Taken with the close-up camera', images: [
    { src: '/images/cameras/closeup/closeup-03.webp', width: 1200, height: 898, alt: 'Close-up camera image of many star-shaped colonies of the green alga Pediastrum, in green and blue tones on a dark background' },
    { src: '/images/cameras/closeup/closeup-01.webp', width: 1200, height: 900, alt: 'Close-up camera image of an aquatic insect larva, with a length measurement of 702.47 µm drawn across its head and a 200 µm scale bar' },
    { src: '/images/cameras/closeup/closeup-02.webp', width: 1200, height: 900, alt: 'Close-up camera image of the head and front segments of an aquatic insect larva, with a 200 µm scale bar' },
  ] },
]
