import { readFileSync } from 'node:fs'

// 交接包给出的原文沿用动态资料。只为无登录身份的预置人物补全 s05 已有字段。
export const presetProfiles = {
  Luna: { age: 24, gender: 'woman', school: 'Westmere College', study: 'Visual arts' },
  Elliot: { age: 27, gender: 'man', school: 'Northlake College', study: 'Literature' },
  June: { age: 26, gender: 'woman', school: 'Westmere College', study: 'Ceramics' },
  Sofia: {
    age: 25, gender: 'woman', languages: 'English, Spanish', school: 'Westmere College', study: 'Illustration',
    belief: 'The best part of a trip is the bit I end up drawing on the train home.'
  },
  Cleo: {
    age: 26, gender: 'woman', languages: 'English, French', school: 'Northlake College',
    study: 'Architecture', occupation: 'Architectural designer',
    askMe: 'Which street in your city would you walk down twice?'
  },
  River: {
    age: 29, gender: 'woman', school: 'Northlake College', study: 'Outdoor education',
    belief: 'A good guide leaves time for the slowest person to enjoy the view.',
    askMe: 'What do you pack for a day in the snow?'
  },
  Theo: {
    age: 25, gender: 'man', languages: 'Arabic, English', school: 'Westmere College', study: 'Hospitality',
    belief: 'Remembering how someone takes their coffee is a small way to say welcome.'
  },
  Mia: {
    age: 28, gender: 'woman', languages: 'English, Italian', school: 'Westmere College', study: 'Costume design',
    belief: 'A neatly mended sleeve tells you how much someone loved a coat.'
  },
  Moss: {
    bio: 'Most at home on a trail or in a good book.', interestIds: ['nature', 'books'],
    age: 25, gender: 'man', languages: 'English, French', school: 'Northlake College',
    study: 'Environmental science', occupation: 'Park ranger',
    belief: 'Leave every trail a little better than you found it.',
    askMe: 'Where would you stop to read on a long walk?'
  },
  'Nora Ellis': {
    bio: 'I keep a reading list on the back of an old postcard.', interestIds: ['books', 'slow living', 'art'],
    age: 28, gender: 'woman', languages: 'English, French', school: 'Westmere College',
    study: 'Library science', occupation: 'Librarian',
    belief: 'A book can feel entirely different the second time around.',
    askMe: 'Which book would you like to read again for the first time?'
  },
  'Liam Carter': {
    bio: 'Long walks, winter skies and a paperback in my pocket.', interestIds: ['books', 'nature', 'winter'],
    age: 27, gender: 'man', languages: 'English, Spanish', school: 'Northlake College',
    study: 'Geography', occupation: 'Cartographer',
    belief: 'I learn a place best by walking it in different seasons.',
    askMe: 'What landmark tells you that you’re nearly home?'
  },
  Samira: {
    bio: 'Sketchbooks, quiet cafes and handwritten notes.', interestIds: ['books', 'art', 'nature'],
    age: 26, gender: 'woman', languages: 'Arabic, English', school: 'Westmere College',
    study: 'Graphic design', occupation: 'Book designer',
    belief: 'A quick sketch can bring back the sounds of a whole afternoon.',
    askMe: 'Which part of your city would you sketch first?'
  }
}
const moments = JSON.parse(readFileSync(new URL('./moments.json', import.meta.url), 'utf8'))
for (const entry of moments) {
  const profile = presetProfiles[entry.name]
  if (!profile) continue
  profile.bio = entry.bio
  profile.interestIds = entry.interests
  if (entry.occupation) profile.occupation = entry.occupation
  if (entry.languages) profile.languages = entry.languages
  if (entry.outlook) profile.belief = entry.outlook
  if (entry.conversation) profile.askMe = entry.conversation
}

// 在调用方事务中核对来源并锁定记录。公开动态的 Luna 和早期申请联系人各自保留原编号。
export async function fillPresetProfiles(db) {
  const [people] = await db.execute(`SELECT u.id,u.appId,u.externalId,u.displayName,u.bio,u.gender,u.birthDate,u.attributes
    FROM User u JOIN App a ON a.id=u.appId AND a.publicId='83293368' AND a.active=1
    WHERE u.deleted_at IS NULL AND u.status='active' AND u.attributes->>'$.fixture'='true'
      AND NOT EXISTS (SELECT 1 FROM Identity i WHERE i.appId=u.appId AND i.userId=u.id)
      AND (
        (u.attributes->>'$.handoff'='true' AND u.externalId=CONCAT('handoff:',u.displayName)
          AND EXISTS (SELECT 1 FROM discover_items d WHERE d.app_id=u.appId AND d.owner_id=u.id
            AND d.kind='moment' AND d.status='published' AND d.deleted_at IS NULL
            AND d.attributes->>'$.curated'='true' AND d.attributes->'$.previewFor' IS NULL))
        OR (u.attributes->>'$.handoff'='true' AND u.externalId='letters-20261228-v1:samira' AND u.displayName='Samira')
        OR (u.externalId IS NULL AND u.attributes->'$.handoff' IS NULL
          AND u.displayName IN ('Nora Ellis','Liam Carter','Luna','Moss')
          AND EXISTS (SELECT 1 FROM SignupProfile p WHERE p.appId=u.appId AND p.userId=u.id
            AND p.draft->>'$.displayName'=u.displayName))
      ) ORDER BY u.id FOR UPDATE`)
  const changes = []
  for (const person of people) {
    const profile = presetProfiles[person.displayName]
    if (!profile) continue
    const fields = person.attributes
    const patch = {}
    for (const key of ['languages', 'study', 'occupation', 'belief', 'askMe']) {
      if (!fields[key]) patch[key] = profile[key]
    }
    if (!fields.interestIds?.length || (person.externalId === null &&
        fields.interestIds.length === 1 && fields.interestIds[0] === 'books')) {
      patch.interestIds = profile.interestIds
    }
    // 预置人物只有公开年龄，没有出生日期。明确隐藏的字段保持原样。
    if (!person.birthDate && !fields.handoffAge && fields.showAge !== false) {
      patch.handoffAge = profile.age
      patch.showAge = true
    }
    if (!fields.school && fields.showSchool !== false) {
      patch.school = profile.school
      patch.showSchool = true
    }
    if (person.bio && person.gender && !Object.keys(patch).length) continue
    const [result] = await db.execute(`UPDATE User
      SET bio=?,gender=?,attributes=JSON_MERGE_PATCH(attributes,?),updatedAt=NOW(3)
      WHERE appId=? AND id=? AND attributes->>'$.fixture'='true'
        AND NOT EXISTS (SELECT 1 FROM Identity i WHERE i.appId=? AND i.userId=?)`,
      [person.bio || profile.bio, person.gender || profile.gender, JSON.stringify(patch),
        person.appId, person.id, person.appId, person.id])
    if (result.affectedRows !== 1) throw new Error('预置人物身份已变更')
    changes.push(person.displayName)
  }
  return changes
}
