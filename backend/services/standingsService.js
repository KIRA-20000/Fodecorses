import User from '../models/User.js';
import Submission from '../models/Submission.js';

const WRONG_VERDICTS = [
    'WRONG_ANSWER',
    'TIME_LIMIT_EXCEEDED',
    'MEMORY_LIMIT_EXCEEDED',
    'COMPILATION_ERROR',
    'RUNTIME_ERROR'
];

export async function getGlobalStandings() {
    return User.aggregate([
        {
            $lookup: {
                from: Submission.collection.name,
                localField: '_id',
                foreignField: 'userId',
                as: 'submissions'
            }
        },
        {
            $addFields: {
                username: {
                    $cond: [
                        {
                            $and: [
                                { $ne: ['$username', null] },
                                { $ne: ['$username', ''] }
                            ]
                        },
                        '$username',
                        '$handle'
                    ]
                },

                attempts: {
                    $size: '$submissions'
                },

                correct: {
                    $size: {
                        $setUnion: [
                            {
                                $map: {
                                    input: {
                                        $filter: {
                                            input: '$submissions',
                                            as: 'submission',
                                            cond: {
                                                $eq: [
                                                    '$$submission.verdict',
                                                    'ACCEPTED'
                                                ]
                                            }
                                        }
                                    },
                                    as: 'submission',
                                    in: '$$submission.problemId'
                                }
                            },
                            []
                        ]
                    }
                },

                wrong: {
                    $size: {
                        $filter: {
                            input: '$submissions',
                            as: 'submission',
                            cond: {
                                $in: [
                                    '$$submission.verdict',
                                    WRONG_VERDICTS
                                ]
                            }
                        }
                    }
                }
            }
        },
        {
            $addFields: {
                score: {
                    $multiply: ['$correct', 100]
                }
            }
        },
        {
            $match: {
                attempts: { $gt: 0 },
                username: {
                    $type: 'string',
                    $ne: ''
                }
            }
        },
        {
            $project: {
                _id: 0,
                userId: '$_id',
                username: 1,
                attempts: 1,
                correct: 1,
                wrong: 1,
                score: 1
            }
        },
        {
            $sort: {
                score: -1,
                correct: -1,
                wrong: 1,
                attempts: 1,
                username: 1
            }
        }
    ]);
}