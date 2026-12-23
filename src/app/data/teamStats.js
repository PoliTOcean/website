import teamData from './teamOrganogram.json';

const names = new Set();
const add = (person) => {
    if (person?.name) names.add(person.name.trim().toLowerCase());
};

add(teamData.leader);
teamData.board.forEach((area) => {
    add(area.pm);
    add(area.cto);
});
teamData.management?.forEach(add);
teamData.divisions.forEach((division) => {
    division.hods?.forEach(add);
    division.tods?.forEach(add);
    division.members?.forEach(add);
});

export const totalMembers = names.size;
export const totalDivisions = teamData.divisions.length;
