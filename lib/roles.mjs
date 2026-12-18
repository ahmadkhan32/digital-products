// IDs are persistent. Append new entries without renumbering existing records.
export const roles = [
  [1, 'Full-Stack Developer'],
  [2, 'Frontend Developer'],
  [3, 'Backend Developer'],
  [4, 'MERN Stack Developer'],
  [5, 'MEAN Stack Developer'],
  [6, 'React Developer'],
  [7, 'Next.js Developer'],
  [8, 'Node.js Developer'],
  [9, 'PHP Developer'],
  [10, 'Laravel Developer'],
  [11, 'WordPress Developer'],
  [12, 'Shopify Developer'],
  [13, 'Python Developer'],
  [14, 'Java Developer'],
  [15, 'Mobile App Developer'],
  [16, 'Flutter Developer'],
  [17, 'Android Developer'],
  [18, 'iOS Developer'],
  [19, 'AI / Machine Learning Developer'],
  [20, 'AI Automation Specialist'],
  [21, 'SaaS Developer'],
  [22, 'Software Engineer'],
  [23, 'UI/UX Designer'],
  [24, 'Graphic Designer'],
  [25, 'Web Designer'],
  [26, 'Database Developer'],
  [27, 'DevOps Engineer'],
  [28, 'Cybersecurity Specialist'],
  [29, 'SEO Specialist'],
  [30, 'Digital Marketing Specialist'],
  [31, 'Automation Developer'],
  [32, 'No-Code / Low-Code Developer'],
  [33, 'Technical Writer'],
  [34, 'Software Product Creator'],
  [35, 'Other'],
].map(([id, label]) => ({ id, label }))
export const accountTypes = {
  buyer: 'Buyer',
  seller: 'Seller / Creator',
  both: 'Buyer + Seller',
}
export const emailTypes = {
  personal: 'Personal Email',
  organization: 'Organization / Business Email',
}
export const classifications = [
  'Individual',
  'Freelancer',
  'Agency',
  'Company',
  'Organization',
]
export const requiresName = (kind) =>
  ['Agency', 'Company', 'Organization'].includes(kind)
export const isSeller = (type) => type === 'seller' || type === 'both'
export function roleLabels(ids, other) {
  return roles
    .filter((r) => ids.includes(r.id))
    .map((r) => (r.id === 35 ? other || r.label : r.label))
}
