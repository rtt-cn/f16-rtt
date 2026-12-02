-- f16-rtt 模块注册
-- 注意：本服务器 schema 没有 roles 表，角色由 rules.js 的 exports.roles 提供（Blue/Red）。
-- 目录名必须等于 title_id：server.js 用 __dirname + "/public/" + title_id 拼 rules.js 路径。
insert into titles ( title_id, title_name, bgg, is_hidden )
values ( 'f16-rtt', '空战基础', 0, 0 )
on conflict ( title_id ) do update set
    title_name = excluded.title_name,
    bgg = excluded.bgg,
    is_hidden = excluded.is_hidden;
