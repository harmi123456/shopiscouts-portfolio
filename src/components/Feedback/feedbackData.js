const placeholderPhoto = (name) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=128&background=e2e2e2&color=141414&bold=true`

export const FEEDBACK_ITEMS = [
  {
    id: '01',
    rotZ: 4,
    quote:
      'Jay has been one of the most patient and amazing developer, we have worked with on our projects. Appreciate his timely response',
    name: 'Vaishali Raheja',
    role: 'Chief of Business at Ikiru',
    photo: placeholderPhoto('Vaishali Raheja'),
  },
  {
    id: '02',
    rotZ: -4,
    quote: 'Best Service and Excellent Communication.',
    name: 'Shobhit Lodha',
    role: 'CEO at WebBoxSolution',
    photo: placeholderPhoto('Shobhit Lodha'),
  },
  {
    id: '03',
    rotZ: 5,
    quote:
      'Jay is a fantastic web developer. His creativity is outstanding and he provides his valuable inputs in content. I highly recommend his services.',
    name: 'Parth Verma',
    role: 'Founder Of The Valuation School',
    photo: placeholderPhoto('Parth Verma'),
  },
]