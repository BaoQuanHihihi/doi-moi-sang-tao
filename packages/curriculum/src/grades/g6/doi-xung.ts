import type { TopicDef } from '../../types'

const r = String.raw

export const doiXung: TopicDef = {
  slug: 'doi-xung',
  title: 'Tính đối xứng của hình phẳng',
  skills: [
    {
      slug: 'nhan-biet-truc-doi-xung',
      title: 'Nhận biết hình có trục đối xứng',
      description: r`Nhận biết một hình có trục đối xứng hay không bằng cách gấp đôi hình theo một đường thẳng.`,
      examplePattern: r`Trong các hình: hình bình hành, hình thang cân, tam giác đều, hình nào không có trục đối xứng?`,
      errors: [
        {
          slug: 'hbh-co-truc',
          label: 'Cho rằng hình bình hành có trục đối xứng',
          wrongExample: r`Đường chéo $AC$ là trục đối xứng của hình bình hành $ABCD$`,
          tip: r`Cắt hình bình hành bằng giấy và gấp theo đường chéo: hai nửa không trùng khít, nên không phải trục đối xứng.`,
        },
        {
          slug: 'cheo-hcn-la-truc',
          label: 'Cho rằng đường chéo của hình chữ nhật là trục đối xứng',
          wrongExample: r`Hình chữ nhật $ABCD$ nhận $AC$ làm trục đối xứng`,
          tip: r`Gấp theo đường chéo thì hai nửa lệch nhau; trục đối xứng của hình chữ nhật là hai đường nối trung điểm các cạnh đối.`,
        },
      ],
    },
    {
      slug: 'dem-so-truc',
      title: 'Đếm số trục đối xứng của một hình',
      description: r`Xác định số trục đối xứng của tam giác đều, hình vuông, hình chữ nhật, hình thoi, lục giác đều, đường tròn.`,
      examplePattern: r`Hình lục giác đều có bao nhiêu trục đối xứng?`,
      errors: [
        {
          slug: 'chi-dem-truc-qua-dinh',
          label: 'Chỉ đếm trục đi qua đỉnh, bỏ sót trục qua trung điểm cạnh',
          wrongExample: r`Lục giác đều có $3$ trục đối xứng`,
          tip: r`Có $3$ trục qua hai đỉnh đối diện và $3$ trục qua trung điểm hai cạnh đối diện: tổng $6$ trục.`,
        },
        {
          slug: 'hinh-vuong-hai-truc',
          label: 'Bỏ sót hai đường chéo khi đếm trục của hình vuông',
          wrongExample: r`Hình vuông có $2$ trục đối xứng`,
          tip: r`Hình vuông có $4$ trục: hai đường chéo và hai đường nối trung điểm các cạnh đối; gấp giấy để kiểm.`,
        },
      ],
    },
    {
      slug: 'nhan-biet-tam-doi-xung',
      title: 'Nhận biết hình có tâm đối xứng',
      description: r`Nhận biết hình có tâm đối xứng (quay nửa vòng quanh tâm thì trùng với chính nó) và chỉ ra tâm đối xứng.`,
      examplePattern: r`Hình nào sau đây có tâm đối xứng: tam giác đều, hình thang cân, hình bình hành?`,
      errors: [
        {
          slug: 'tam-giac-deu-co-tam',
          label: 'Cho rằng tam giác đều có tâm đối xứng',
          wrongExample: r`Tam giác đều $ABC$ có $AB = BC = CA$ nên có tâm đối xứng`,
          tip: r`Quay tam giác đều nửa vòng ($180^\circ$) quanh điểm chính giữa thì đỉnh chĩa xuống dưới, không trùng hình cũ.`,
        },
        {
          slug: 'nham-truc-voi-tam',
          label: 'Cho rằng hình có trục đối xứng thì có tâm đối xứng',
          wrongExample: r`Hình thang cân $ABCD$ có trục đối xứng nên cũng có tâm đối xứng`,
          tip: r`Hai tính chất độc lập nhau: thử quay hình thang cân nửa vòng, đáy lớn và đáy nhỏ đổi chỗ nên không trùng.`,
        },
      ],
    },
    {
      slug: 'hinh-trong-thuc-te',
      title: 'Xác định trục, tâm đối xứng của chữ cái và hình trong thực tế',
      description: r`Xác định chữ cái in hoa, biển báo, logo, hoa văn có trục đối xứng, có tâm đối xứng hay không.`,
      examplePattern: r`Trong các chữ cái in hoa $\mathrm{A}, \mathrm{H}, \mathrm{N}, \mathrm{S}, \mathrm{E}$, chữ nào có tâm đối xứng?`,
      errors: [
        {
          slug: 'chu-n-co-truc',
          label: 'Cho rằng chữ N có trục đối xứng',
          wrongExample: r`Chữ $\mathrm{N}$ có trục đối xứng thẳng đứng`,
          tip: r`Gấp chữ N theo đường thẳng đứng thì nét chéo lệch nhau; chữ N chỉ có tâm đối xứng.`,
        },
        {
          slug: 'chi-chon-mot-loai',
          label: 'Cho rằng một hình chỉ có thể có trục hoặc tâm đối xứng',
          wrongExample: r`Chữ $\mathrm{H}$ có trục đối xứng nên không có tâm đối xứng`,
          tip: r`Một hình có thể có cả hai: chữ H có hai trục đối xứng và có tâm đối xứng là giao điểm của hai trục.`,
        },
      ],
    },
    {
      slug: 've-hinh-doi-xung',
      title: 'Vẽ nốt hình đối xứng qua một trục trên lưới ô vuông',
      description: r`Hoàn thiện hình nhận một đường thẳng (dọc hoặc ngang) làm trục đối xứng trên lưới ô vuông.`,
      examplePattern: r`Trên lưới ô vuông, vẽ tiếp nửa còn lại để được hình nhận đường kẻ đậm làm trục đối xứng.`,
      errors: [
        {
          slug: 'chep-thay-vi-lat',
          label: 'Chép nguyên nửa hình sang bên kia thay vì lật qua trục',
          wrongExample: r`Đỉnh $A$ gần trục nhất nhưng đỉnh tương ứng $A'$ lại xa trục nhất`,
          tip: r`Mỗi điểm và điểm đối xứng của nó cách trục cùng số ô; đếm ô từ trục sang hai bên cho từng đỉnh.`,
        },
        {
          slug: 'dem-o-tu-mep-hinh',
          label: 'Đếm số ô từ mép hình thay vì từ trục',
          wrongExample: r`$A$ cách trục $2$ ô nhưng $A'$ được vẽ cách mép hình $2$ ô`,
          tip: r`Luôn đếm khoảng cách tính từ trục đối xứng, rồi kiểm tra đoạn $AA'$ vuông góc với trục.`,
        },
      ],
    },
  ],
}
